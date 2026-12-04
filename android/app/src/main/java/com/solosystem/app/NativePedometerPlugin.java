package com.solosystem.app;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "NativePedometer",
    permissions = {
        @Permission(
            alias = "activity",
            strings = { Manifest.permission.ACTIVITY_RECOGNITION }
        ),
        @Permission(
            alias = "notifications",
            strings = { Manifest.permission.POST_NOTIFICATIONS }
        )
    }
)
public class NativePedometerPlugin extends Plugin {
    private BroadcastReceiver stepReceiver;

    @Override
    public void load() {
        stepReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (intent == null) return;
                JSObject data = new JSObject();
                data.put("sessionSteps", intent.getIntExtra("sessionSteps", 0));
                data.put("pendingSteps", intent.getIntExtra("pendingSteps", 0));
                String mode = intent.getStringExtra("sensitivity");
                data.put("sensitivity", mode != null ? mode : "walk");
                notifyListeners("stepUpdate", data);
            }
        };

        IntentFilter filter = new IntentFilter(PedometerService.BROADCAST_STEP_UPDATE);
        ContextCompat.registerReceiver(
            getContext(),
            stepReceiver,
            filter,
            ContextCompat.RECEIVER_NOT_EXPORTED
        );
    }

    @Override
    protected void handleOnDestroy() {
        if (stepReceiver != null) {
            try {
                getContext().unregisterReceiver(stepReceiver);
            } catch (Exception ignored) {
            }
            stepReceiver = null;
        }
    }

    private boolean hasActivityRecognition() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return true;
        return ContextCompat.checkSelfPermission(
            getContext(),
            Manifest.permission.ACTIVITY_RECOGNITION
        ) == PackageManager.PERMISSION_GRANTED;
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (!hasActivityRecognition()) {
            requestPermissionForAlias("activity", call, "activityPermissionCallback");
            return;
        }
        startForegroundServiceInternal(call);
    }

    @PermissionCallback
    private void activityPermissionCallback(PluginCall call) {
        if (getPermissionState("activity") == PermissionState.GRANTED || hasActivityRecognition()) {
            startForegroundServiceInternal(call);
        } else {
            call.reject("Physical activity permission is required for background step counting.");
        }
    }

    private void startForegroundServiceInternal(PluginCall call) {
        String sensitivity = call.getString("sensitivity", "walk");
        Intent intent = new Intent(getContext(), PedometerService.class);
        intent.setAction(PedometerService.ACTION_START);
        intent.putExtra(PedometerService.EXTRA_SENSITIVITY, sensitivity);
        ContextCompat.startForegroundService(getContext(), intent);

        JSObject ret = new JSObject();
        ret.put("started", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent intent = new Intent(getContext(), PedometerService.class);
        intent.setAction(PedometerService.ACTION_STOP);
        getContext().startService(intent);

        JSObject ret = new JSObject();
        ret.put("stopped", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void resetSession(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(
            PedometerService.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        boolean active = prefs.getBoolean(PedometerService.KEY_ACTIVE, false);
        prefs.edit()
            .putInt(PedometerService.KEY_SESSION_STEPS, 0)
            .putInt(PedometerService.KEY_PENDING_STEPS, 0)
            .putLong(PedometerService.KEY_STARTED_AT_MS, active ? System.currentTimeMillis() : 0L)
            .apply();

        if (active) {
            Intent intent = new Intent(getContext(), PedometerService.class);
            intent.setAction(PedometerService.ACTION_RESET);
            ContextCompat.startForegroundService(getContext(), intent);
        }
        call.resolve();
    }

    @PluginMethod
    public void setSensitivity(PluginCall call) {
        String sensitivity = call.getString("sensitivity", "walk");
        SharedPreferences prefs = getContext().getSharedPreferences(
            PedometerService.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        prefs.edit().putString(PedometerService.KEY_SENSITIVITY, sensitivity).apply();

        if (prefs.getBoolean(PedometerService.KEY_ACTIVE, false)) {
            Intent intent = new Intent(getContext(), PedometerService.class);
            intent.setAction(PedometerService.ACTION_SET_SENSITIVITY);
            intent.putExtra(PedometerService.EXTRA_SENSITIVITY, sensitivity);
            ContextCompat.startForegroundService(getContext(), intent);
        }
        call.resolve();
    }

    @PluginMethod
    public void consumePendingSteps(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(
            PedometerService.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        String expectedMode = call.getString("expectedMode", "");
        String activeSensitivity = prefs.getString(PedometerService.KEY_SENSITIVITY, "walk");
        boolean isJumpRope = "jump_rope".equals(activeSensitivity);

        boolean modeMatches =
            expectedMode == null || expectedMode.isEmpty() ||
            ("jump_rope".equals(expectedMode) && isJumpRope) ||
            ("pedometer".equals(expectedMode) && !isJumpRope);

        if (!modeMatches) {
            JSObject mismatch = new JSObject();
            mismatch.put("pendingSteps", 0);
            mismatch.put("sessionSteps", 0);
            mismatch.put("isActive", false);
            mismatch.put("startedAtMs", 0L);
            mismatch.put("sensitivity", activeSensitivity);
            call.resolve(mismatch);
            return;
        }

        int pending = prefs.getInt(PedometerService.KEY_PENDING_STEPS, 0);
        int sessionSteps = prefs.getInt(PedometerService.KEY_SESSION_STEPS, 0);
        boolean isActive = prefs.getBoolean(PedometerService.KEY_ACTIVE, false);
        long startedAtMs = prefs.getLong(PedometerService.KEY_STARTED_AT_MS, 0L);

        if (pending > 0) {
            prefs.edit().putInt(PedometerService.KEY_PENDING_STEPS, 0).apply();
        }

        JSObject ret = new JSObject();
        ret.put("pendingSteps", pending);
        ret.put("sessionSteps", sessionSteps);
        ret.put("isActive", isActive);
        ret.put("startedAtMs", startedAtMs);
        ret.put("sensitivity", activeSensitivity);
        call.resolve(ret);
    }
}
