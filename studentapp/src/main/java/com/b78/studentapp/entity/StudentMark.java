package com.b78.studentapp.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "student_marks")
public class StudentMark {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "account_id", nullable = false) private Account student;
    @Column(nullable = false, length = 120) private String subject;
    private Integer semester;
    @Column(nullable = false) private Integer score;
    @Column(name = "maximum_score", nullable = false) private Integer maximumScore;
    @Column(nullable = false) private Instant recordedAt = Instant.now();
    public Long getId(){return id;} public Account getStudent(){return student;} public void setStudent(Account v){student=v;}
    public String getSubject(){return subject;} public void setSubject(String v){subject=v;}
    public Integer getSemester(){return semester;} public void setSemester(Integer v){semester=v;}
    public Integer getScore(){return score;} public void setScore(Integer v){score=v;}
    public Integer getMaximumScore(){return maximumScore;} public void setMaximumScore(Integer v){maximumScore=v;}
    public Instant getRecordedAt(){return recordedAt;}
}
