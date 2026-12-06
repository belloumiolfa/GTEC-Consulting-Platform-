package GETEC.example.GTEC.Enums;

import org.springframework.context.MessageSource;

import java.util.Locale;

public enum CartStatus {
    ACTIVE("CartStatus.active"),       // Student currently adding courses
    ORDERED("CartStatus.ordered"),      // Checkout / payment completed
    ABANDONED("CartStatus.Abandoned");    // Cart left without purchase
    private final String messageKey;

    CartStatus(String messageKey) {
        this.messageKey = messageKey;
    }

    public String getLabel(MessageSource messageSource, Locale locale) {
        return messageSource.getMessage(this.messageKey, null, locale);
    }
}
