package com.openuni.connect.service;

import org.springframework.stereotype.Service;

@Service
public class HelloService {

    public String getMessage() {
        return "OpenUni Connect backend is running!";
    }
}