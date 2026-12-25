package com.b78.studentapp.controller;

import com.b78.studentapp.entity.Account;
import com.b78.studentapp.entity.StudentMark;
import com.b78.studentapp.repository.AccountRepository;
import com.b78.studentapp.repository.StudentMarkRepository;
import jakarta.transaction.Transactional;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/academic/marks")
@CrossOrigin(origins = "http://localhost:3000")
@Transactional
public class AdminMarksController {
    private final StudentMarkRepository marks;
    private final AccountRepository accounts;
    public AdminMarksController(StudentMarkRepository marks, AccountRepository accounts) { this.marks = marks; this.accounts = accounts; }

    @GetMapping public List<Map<String,Object>> list() { return marks.findAllByOrderByRecordedAtDesc().stream().map(this::view).toList(); }
    @PostMapping public Map<String,Object> create(@RequestBody Map<String,Object> body) { StudentMark mark = new StudentMark(); apply(mark, body); return view(marks.save(mark)); }
    @PutMapping("/{id}") public Map<String,Object> update(@PathVariable long id, @RequestBody Map<String,Object> body) { StudentMark mark = marks.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)); apply(mark, body); return view(marks.save(mark)); }
    @DeleteMapping("/{id}") public void delete(@PathVariable long id) { marks.deleteById(id); }

    private void apply(StudentMark mark, Map<String,Object> body) {
        Account student = student(body.get("studentId"));
        String subject = text(body.get("subject"));
        Integer score = number(body.get("score")), maximum = number(body.get("maximumScore")), semester = number(body.get("semester"));
        if (subject.isBlank() || score == null || maximum == null || score < 0 || maximum < 1 || score > maximum || (semester != null && (semester < 1 || semester > 12)))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide subject, valid score, maximum score and optional semester");
        mark.setStudent(student); mark.setSubject(subject); mark.setScore(score); mark.setMaximumScore(maximum); mark.setSemester(semester);
    }
    private Account student(Object value) { Integer id = number(value); if (id == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student is required"); Account account = accounts.findById(id.longValue()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found")); if (!"STUDENT".equals(account.getRole())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected account is not a student"); return account; }
    private Integer number(Object value) { if (value instanceof Number n) return n.intValue(); try { return value == null || value.toString().isBlank() ? null : Integer.valueOf(value.toString()); } catch (NumberFormatException e) { return null; } }
    private String text(Object value) { return value == null ? "" : value.toString().trim(); }
    private Map<String,Object> view(StudentMark m) { Map<String,Object> d=new LinkedHashMap<>(); d.put("id",m.getId()); d.put("studentId",m.getStudent().getId()); d.put("studentName",m.getStudent().getName()); d.put("rollNumber",m.getStudent().getRollNumber()); d.put("subject",m.getSubject()); d.put("semester",m.getSemester()); d.put("score",m.getScore()); d.put("maximumScore",m.getMaximumScore()); d.put("percentage",Math.round(1000.0*m.getScore()/m.getMaximumScore())/10.0); d.put("recordedAt",m.getRecordedAt().toString()); return d; }
}
