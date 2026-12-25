package com.b78.studentapp.controller;
import java.util.Map; import org.springframework.web.bind.annotation.GetMapping; import org.springframework.web.bind.annotation.RestController;
@RestController public class StatusController { @GetMapping("/") public Map<String,String> status(){return Map.of("application","Student Management System","status","running","api","http://localhost:9060");} }
