package com.b78.studentapp.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "attendance_records", uniqueConstraints = @UniqueConstraint(columnNames = {"account_id", "subject", "attendance_date"}))
public class AttendanceRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "account_id", nullable = false) private Account student;
    @Column(nullable = false, length = 120) private String subject;
    @Column(name = "attendance_date", nullable = false) private LocalDate date;
    @Column(nullable = false, length = 10) private String status;
    public Long getId(){return id;} public Account getStudent(){return student;} public void setStudent(Account v){student=v;}
    public String getSubject(){return subject;} public void setSubject(String v){subject=v;}
    public LocalDate getDate(){return date;} public void setDate(LocalDate v){date=v;}
    public String getStatus(){return status;} public void setStatus(String v){status=v;}
}
