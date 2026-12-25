package com.b78.studentapp.dto;
import jakarta.validation.constraints.*;
public record AdminRegistrationRequest(@NotBlank @Size(max=120) String name,@NotBlank @Email String email,@NotBlank @Size(max=40) String employeeId,@NotBlank @Pattern(regexp="^[+0-9() -]{7,20}$") String phone,@NotBlank @Size(min=8,max=72) String password,@NotBlank String confirmPassword){}
