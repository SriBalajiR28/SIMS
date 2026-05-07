package com.stockapp.stockapp.service;



import java.time.LocalDateTime;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.stockapp.stockapp.repository.OtpRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ScheduledTasks {

    private final OtpRepository otpRepository;

    // Runs every 30 minutes
    @Scheduled(fixedRate = 1800000)
    public void cleanExpiredOtps() {
        otpRepository.deleteExpired(LocalDateTime.now());
        log.info("Expired OTPs cleaned.");
    }
}