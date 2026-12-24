package com.chatbot.chatbot.model;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KnowledgeFile {
	private String topic;
	private List<KnowledgeQuestion> questions;
}
