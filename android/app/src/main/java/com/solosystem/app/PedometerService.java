package com.solosystem.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

public class PedometerService extends Service implements SensorEventListener {
    public static final String ACTION_START = "com.solosystem.app.PEDOMETER_START";
    public static final String ACTION_STOP = "com.solosystem.app.PEDOMETER_STOP";
    public static final String ACTION_RESET = "com.solosystem.app.PEDOMETER_RESET";
    public static final String ACTION_SET_SENSITIVITY = "com.solosystem.app.PEDOMETER_SENSITIVITY";
    public static final String BROADCAST_STEP_UPDATE = "com.solosystem.app.STEP_UPDATE";

    public static final String EXTRA_SENSITIVITY = "sensitivity";
    public static final String PREFS_NAME = "solo_system_pedometer_prefs";
    public static final String KEY_ACTIVE = "is_active";
    public static final String KEY_SESSION_STEPS = "session_steps";
    public static final String KEY_PENDING_STEPS = "pending_steps";
    public static final String KEY_STARTED_AT_MS = "started_at_ms";
    public static final String KEY_SENSITIVITY = "sensitivity";

    private static final String CHANNEL_ID = "pedometer-tracking";
    private static final int NOTIFICATION_ID = 401;

    private SensorManager sensorManager;
    private Sensor stepDetectorSensor;
    private Sensor stepCounterSensor;
    private Sensor accelerometerSensor;
    private PowerManager.WakeLock wakeLock;

    private float lastCounterValue = -1f;
    private double gravityEstimate = 9.81;
    private boolean wasAboveThreshold = false;
    private long lastAccelStepTimeMs = 0L;
    private double accelThreshold = 1.15; // default 'walk' sensitivity
    private boolean usingHardwareSteps = false;
    private boolean jumpRopeMode = false;
    private boolean pendingJumpCandidate = false;
    private long lastJumpPeakMs = 0L;

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            stepDetectorSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
            stepCounterSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            accelerometerSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_START;

        if (ACTION_STOP.equals(action)) {
            stopTracking();
            stopSelf();
            return START_NOT_STICKY;
        }

        if (ACTION_RESET.equals(action)) {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            prefs.edit()
                .putInt(KEY_SESSION_STEPS, 0)
                .putInt(KEY_PENDING_STEPS, 0)
                .putLong(KEY_STARTED_AT_MS, System.currentTimeMillis())
                .apply();
            updateNotification(0);
            broadcastUpdate(0, 0);
            return START_STICKY;
        }

        if (ACTION_SET_SENSITIVITY.equals(action) && intent != null) {
            String sens = intent.getStringExtra(EXTRA_SENSITIVITY);
            applySensitivity(sens);
            return START_STICKY;
        }

        if (intent != null && intent.hasExtra(EXTRA_SENSITIVITY)) {
            applySensitivity(intent.getStringExtra(EXTRA_SENSITIVITY));
        } else {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            applySensitivity(prefs.getString(KEY_SENSITIVITY, "walk"));
        }

        startTracking();
        return START_STICKY;
    }

    private void applySensitivity(String sensitivity) {
        boolean prevJumpMode = jumpRopeMode;
        jumpRopeMode = "jump_rope".equals(sensitivity);

        if ("run".equals(sensitivity)) {
            accelThreshold = 1.80;
        } else if ("balanced".equals(sensitivity)) {
            accelThreshold = 1.40;
        } else {
            accelThreshold = 1.10;
        }
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        prefs.edit()
            .putString(KEY_SENSITIVITY, sensitivity != null ? sensitivity : "walk")
            .apply();

        if (prevJumpMode != jumpRopeMode && prefs.getBoolean(KEY_ACTIVE, false)) {
            registerSensors();
            updateNotification(prefs.getInt(KEY_SESSION_STEPS, 0));
        }
    }

    private void startTracking() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        int sessionSteps = prefs.getInt(KEY_SESSION_STEPS, 0);
        long startedAt = prefs.getLong(KEY_STARTED_AT_MS, 0L);
        if (startedAt <= 0L) {
            startedAt = System.currentTimeMillis();
        }
        prefs.edit()
            .putBoolean(KEY_ACTIVE, true)
            .putLong(KEY_STARTED_AT_MS, startedAt)
            .apply();

        Notification notification = buildNotification(sessionSteps);
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }

        acquireWakeLock();
        registerSensors();
    }

    private void stopTracking() {
        unregisterSensors();
        releaseWakeLock();
        getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_ACTIVE, false)
            .apply();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE);
        } else {
            stopForeground(true);
        }
    }

    private void registerSensors() {
        if (sensorManager == null) return;
        sensorManager.unregisterListener(this);
        lastCounterValue = -1f;
        usingHardwareSteps = false;
        wasAboveThreshold = false;
        pendingJumpCandidate = false;
        lastJumpPeakMs = 0L;
        gravityEstimate = 9.81;

        if (jumpRopeMode) {
            if (accelerometerSensor != null) {
                sensorManager.registerListener(this, accelerometerSensor, SensorManager.SENSOR_DELAY_GAME);
            }
            return;
        }

        // Prefer dedicated low-power hardware step detector / counter
        if (stepDetectorSensor != null) {
            boolean ok = sensorManager.registerListener(this, stepDetectorSensor, SensorManager.SENSOR_DELAY_NORMAL);
            if (ok) {
                usingHardwareSteps = true;
            }
        }
        if (!usingHardwareSteps && stepCounterSensor != null) {
            boolean ok = sensorManager.registerListener(this, stepCounterSensor, SensorManager.SENSOR_DELAY_NORMAL);
            if (ok) {
                usingHardwareSteps = true;
            }
        }
        // Always allow accelerometer fallback if hardware step sensors are unavailable
        if (!usingHardwareSteps && accelerometerSensor != null) {
            sensorManager.registerListener(this, accelerometerSensor, SensorManager.SENSOR_DELAY_GAME);
        }
    }

    private void unregisterSensors() {
        if (sensorManager != null) {
            sensorManager.unregisterListener(this);
        }
    }

    private void acquireWakeLock() {
        if (wakeLock != null && wakeLock.isHeld()) return;
        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "SoloSystem:PedometerWakeLock");
            wakeLock.setReferenceCounted(false);
            wakeLock.acquire();
        }
    }

    private void releaseWakeLock() {
        if (wakeLock != null && wakeLock.isHeld()) {
            try {
                wakeLock.release();
            } catch (Exception ignored) {
            }
        }
        wakeLock = null;
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event == null || event.sensor == null) return;

        int type = event.sensor.getType();
        if (type == Sensor.TYPE_STEP_DETECTOR) {
            recordSteps(1);
        } else if (type == Sensor.TYPE_STEP_COUNTER) {
            float totalSinceBoot = event.values[0];
            if (lastCounterValue < 0f) {
                lastCounterValue = totalSinceBoot;
                return;
            }
            int delta = Math.round(totalSinceBoot - lastCounterValue);
            lastCounterValue = totalSinceBoot;
            if (delta > 0 && delta < 500) {
                recordSteps(delta);
            }
        } else if (type == Sensor.TYPE_ACCELEROMETER && (jumpRopeMode || !usingHardwareSteps)) {
            double x = event.values[0];
            double y = event.values[1];
            double z = event.values[2];
            double rawMag = Math.sqrt(x * x + y * y + z * z);

            if (jumpRopeMode) {
                gravityEstimate = 0.85 * gravityEstimate + 0.15 * rawMag;
                double netMag = Math.abs(rawMag - gravityEstimate);
                long now = System.currentTimeMillis();

                if (netMag >= 16.5 && !wasAboveThreshold) {
                    wasAboveThreshold = true;
                    long gap = now - lastJumpPeakMs;
                    if (gap >= 280L && gap <= 900L) {
                        if (pendingJumpCandidate) {
                            pendingJumpCandidate = false;
                            recordSteps(2);
                        } else {
                            recordSteps(1);
                        }
                        lastJumpPeakMs = now;
                    } else if (gap > 900L) {
                        pendingJumpCandidate = true;
                        lastJumpPeakMs = now;
                    }
                } else if (netMag < 6.5) {
                    wasAboveThreshold = false;
                }
            } else {
                gravityEstimate = 0.82 * gravityEstimate + 0.18 * rawMag;
                double delta = Math.abs(rawMag - gravityEstimate);
                long now = System.currentTimeMillis();

                if (delta >= accelThreshold && !wasAboveThreshold) {
                    wasAboveThreshold = true;
                    if (now - lastAccelStepTimeMs >= 250L) {
                        lastAccelStepTimeMs = now;
                        recordSteps(1);
                    }
                } else if (delta < accelThreshold * 0.45) {
                    wasAboveThreshold = false;
                }
            }
        }
    }

    private synchronized void recordSteps(int count) {
        if (count <= 0) return;
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        int sessionSteps = prefs.getInt(KEY_SESSION_STEPS, 0) + count;
        int pendingSteps = prefs.getInt(KEY_PENDING_STEPS, 0) + count;

        prefs.edit()
            .putInt(KEY_SESSION_STEPS, sessionSteps)
            .putInt(KEY_PENDING_STEPS, pendingSteps)
            .apply();

        updateNotification(sessionSteps);
        broadcastUpdate(sessionSteps, pendingSteps);
    }

    private void broadcastUpdate(int sessionSteps, int pendingSteps) {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        String activeSens = prefs.getString(KEY_SENSITIVITY, jumpRopeMode ? "jump_rope" : "walk");
        Intent intent = new Intent(BROADCAST_STEP_UPDATE);
        intent.setPackage(getPackageName());
        intent.putExtra("sessionSteps", sessionSteps);
        intent.putExtra("pendingSteps", pendingSteps);
        intent.putExtra("sensitivity", activeSens);
        sendBroadcast(intent);
    }

    private void createNotificationChannel() {
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) return;
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "Pedometer Background Tracking",
            NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription("Keeps step counting active while your phone screen is turned off.");
        channel.setShowBadge(false);
        manager.createNotificationChannel(channel);
    }

    private Notification buildNotification(int sessionSteps) {
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            this,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String title = jumpRopeMode ? "System Jump Rope Active" : "System Pedometer Active";
        String body = String.format(
            java.util.Locale.US,
            jumpRopeMode
                ? "Screen-off jump counting active · %,d jumps recorded"
                : "Screen-off tracking active · %,d steps recorded",
            sessionSteps
        );

        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(body)
            .setSmallIcon(android.R.drawable.ic_menu_directions)
            .setOngoing(true)
            .setSilent(true)
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setContentIntent(pendingIntent)
            .build();
    }

    private void updateNotification(int sessionSteps) {
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager != null) {
            manager.notify(NOTIFICATION_ID, buildNotification(sessionSteps));
        }
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
    }

    @Override
    public void onDestroy() {
        unregisterSensors();
        releaseWakeLock();
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
