package GETEC.example.GTEC.Enums;

import org.springframework.context.MessageSource;

import java.util.Locale;

public enum Role {
    STUDENT("Student"),
    INSTRUCTOR("Instructor"),
    ADMIN("Administrator"),
    SUPER_ADMIN("Super Administrator");
    private final String messageKey;

    Role(String messageKey) {
        this.messageKey = messageKey;
    }

    public String getLabel(MessageSource messageSource, Locale locale) {
        return messageSource.getMessage(this.messageKey, null, locale);
    }

}
