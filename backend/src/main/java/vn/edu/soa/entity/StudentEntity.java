package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "students")
public class StudentEntity {
    @Id
    @Column(length = 32)
    private String studentId;

    @Column(nullable = false, length = 128)
    private String fullName;

    @Column(nullable = false, length = 64)
    private String className;

    @Column(nullable = false, length = 128)
    private String major;

    private double gpa;

    @Column(nullable = false, length = 64)
    private String status;

    public StudentEntity() {
    }

    public StudentEntity(String studentId, String fullName, String className, String major, double gpa, String status) {
        this.studentId = studentId;
        this.fullName = fullName;
        this.className = className;
        this.major = major;
        this.gpa = gpa;
        this.status = status;
    }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }
    public String getMajor() { return major; }
    public void setMajor(String major) { this.major = major; }
    public double getGpa() { return gpa; }
    public void setGpa(double gpa) { this.gpa = gpa; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
