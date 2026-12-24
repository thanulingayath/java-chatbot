package com.chatbot.chatbot.service;

import java.net.InetSocketAddress;
import java.net.Socket;

import org.springframework.stereotype.Service;

@Service
public class InternetService {

    private static final String CHECK_HOST = "generativelanguage.googleapis.com";
    private static final int CHECK_PORT = 443;
    private static final int TIMEOUT_MS = 1500;

    public boolean isInternetAvailable() {

        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(CHECK_HOST, CHECK_PORT), TIMEOUT_MS);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}