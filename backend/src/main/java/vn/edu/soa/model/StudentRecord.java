package vn.edu.soa.model;

public class StudentRecord {
    private String studentId;
    private String fullName;
    private String className;
    private String major;
    private double gpa;
    private String status;

    public StudentRecord() {
    }

    public StudentRecord(String studentId, String fullName, String className, String major, double gpa, String status) {
        this.studentId = studentId;
        this.fullName = fullName;
        this.className = className;
        this.major = major;
        this.gpa = gpa;
        this.status = status;
    }

    public String getStudentId() {
        return studentId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getClassName() {
        return className;
    }

    public String getMajor() {
        return major;
    }

    public double getGpa() {
        return gpa;
    }

    public String getStatus() {
        return status;
    }
}
