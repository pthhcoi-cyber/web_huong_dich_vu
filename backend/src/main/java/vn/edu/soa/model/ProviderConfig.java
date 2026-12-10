package vn.edu.soa.model;

public class ProviderConfig {
    private String studentStorageEngine = "SQL_LEGACY_V1";
    private boolean studentBreakingChange = false;
    private boolean weatherPrimaryUp = true;
    private boolean weatherBackupUp = true;
    private boolean weatherSelfHealing = true;
    private boolean authEnforced = true;
    private boolean orderPaymentFail = false;
    private boolean orderEnableCompensation = true;
    private int simulatedLatencyMs = 0;
    private boolean rateLimitEnabled = false;
    private boolean circuitBreakerEnabled = false;
    private boolean responseCacheEnabled = false;

    public void resetDefaults() {
        this.studentStorageEngine = "SQL_LEGACY_V1";
        this.studentBreakingChange = false;
        this.weatherPrimaryUp = true;
        this.weatherBackupUp = true;
        this.weatherSelfHealing = true;
        this.authEnforced = true;
        this.orderPaymentFail = false;
        this.orderEnableCompensation = true;
        this.simulatedLatencyMs = 0;
        this.rateLimitEnabled = false;
        this.circuitBreakerEnabled = false;
        this.responseCacheEnabled = false;
    }

    public String getStudentStorageEngine() {
        return studentStorageEngine;
    }

    public void setStudentStorageEngine(String studentStorageEngine) {
        this.studentStorageEngine = studentStorageEngine;
    }

    public boolean isStudentBreakingChange() {
        return studentBreakingChange;
    }

    public void setStudentBreakingChange(boolean studentBreakingChange) {
        this.studentBreakingChange = studentBreakingChange;
    }

    public boolean isWeatherPrimaryUp() {
        return weatherPrimaryUp;
    }

    public void setWeatherPrimaryUp(boolean weatherPrimaryUp) {
        this.weatherPrimaryUp = weatherPrimaryUp;
    }

    public boolean isWeatherBackupUp() {
        return weatherBackupUp;
    }

    public void setWeatherBackupUp(boolean weatherBackupUp) {
        this.weatherBackupUp = weatherBackupUp;
    }

    public boolean isWeatherSelfHealing() {
        return weatherSelfHealing;
    }

    public void setWeatherSelfHealing(boolean weatherSelfHealing) {
        this.weatherSelfHealing = weatherSelfHealing;
    }

    public boolean isAuthEnforced() {
        return authEnforced;
    }

    public void setAuthEnforced(boolean authEnforced) {
        this.authEnforced = authEnforced;
    }

    public boolean isOrderPaymentFail() {
        return orderPaymentFail;
    }

    public void setOrderPaymentFail(boolean orderPaymentFail) {
        this.orderPaymentFail = orderPaymentFail;
    }

    public boolean isOrderEnableCompensation() {
        return orderEnableCompensation;
    }

    public void setOrderEnableCompensation(boolean orderEnableCompensation) {
        this.orderEnableCompensation = orderEnableCompensation;
    }

    public int getSimulatedLatencyMs() {
        return simulatedLatencyMs;
    }

    public void setSimulatedLatencyMs(int simulatedLatencyMs) {
        this.simulatedLatencyMs = simulatedLatencyMs;
    }

    public boolean isRateLimitEnabled() {
        return rateLimitEnabled;
    }

    public void setRateLimitEnabled(boolean rateLimitEnabled) {
        this.rateLimitEnabled = rateLimitEnabled;
    }

    public boolean isCircuitBreakerEnabled() {
        return circuitBreakerEnabled;
    }

    public void setCircuitBreakerEnabled(boolean circuitBreakerEnabled) {
        this.circuitBreakerEnabled = circuitBreakerEnabled;
    }

    public boolean isResponseCacheEnabled() {
        return responseCacheEnabled;
    }

    public void setResponseCacheEnabled(boolean responseCacheEnabled) {
        this.responseCacheEnabled = responseCacheEnabled;
    }
}
