package GETEC.example.GTEC.Enums;

import org.springframework.context.MessageSource;

import java.util.Locale;

public enum Level {
    BEGINNER("level.beginner"),
    INTERMEDIATE("level.intermediate"),
    ADVANCED("level.advanced"),
    EXPERT("level.expert");

    private final String messageKey;

    Level(String messageKey) {
        this.messageKey = messageKey;
    }

    public String getLabel(MessageSource messageSource, Locale locale) {
        return messageSource.getMessage(this.messageKey, null, locale);
    }

    public String getMessageKey() {
        return messageKey;
    }
}
