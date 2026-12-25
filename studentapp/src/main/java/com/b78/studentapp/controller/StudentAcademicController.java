package com.b78.studentapp.controller;

import com.b78.studentapp.entity.Account;
import com.b78.studentapp.repository.AccountRepository;
import com.b78.studentapp.repository.AttendanceRepository;
import com.b78.studentapp.repository.StudentMarkRepository;
import jakarta.transaction.Transactional;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/student/me")
@CrossOrigin(origins = "http://localhost:3000")
@Transactional
public class StudentAcademicController {
    private final AccountRepository accounts;
    private final StudentMarkRepository marks;
    private final AttendanceRepository attendance;
    public StudentAcademicController(AccountRepository accounts, StudentMarkRepository marks, AttendanceRepository attendance) { this.accounts=accounts;this.marks=marks;this.attendance=attendance; }

    @GetMapping("/marks") public java.util.List<Map<String,Object>> marks(java.security.Principal principal) { Account student=current(principal);return marks.findByStudent_IdOrderBySemesterAsc(student.getId()).stream().map(m->{Map<String,Object>d=new LinkedHashMap<>();d.put("id",m.getId());d.put("subject",m.getSubject());d.put("semester",m.getSemester());d.put("score",m.getScore());d.put("maximumScore",m.getMaximumScore());d.put("percentage",Math.round(1000.0*m.getScore()/m.getMaximumScore())/10.0);return d;}).toList(); }
    @GetMapping("/attendance") public Map<String,Object> attendance(java.security.Principal principal) { Account student=current(principal);var rows=attendance.findByStudent_IdOrderByDateDesc(student.getId());long present=rows.stream().filter(a->"PRESENT".equals(a.getStatus())).count();Map<String,Object> result=new LinkedHashMap<>();result.put("records",rows.stream().map(a->{Map<String,Object>d=new LinkedHashMap<>();d.put("id",a.getId());d.put("subject",a.getSubject());d.put("date",a.getDate().toString());d.put("status",a.getStatus());return d;}).toList());result.put("present",present);result.put("absent",rows.size()-present);result.put("percentage",rows.isEmpty()?0:Math.round(1000.0*present/rows.size())/10.0);return result; }
    private Account current(java.security.Principal principal) {if(principal==null)throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);return accounts.findByEmailIgnoreCase(principal.getName()).filter(a->"STUDENT".equals(a.getRole())).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN));}
}
