package GETEC.example.GTEC.Enums;

import org.springframework.context.MessageSource;

import java.util.Locale;

public enum Status {
    ACTIVE("status.active"),
    INACTIVE("status.inactive"),
    APPROVED("status.approved"),
    REJECTED("status.rejected"),

    PENDING("status.pending"),
    ENROLLED("status.enrolled"),
    COMPLETED("status.completed"),
    DROPPED("status.dropped"),
    UNENROLLED ("status.unenrolled");

    private final String messageKey;

    Status(String messageKey) {
        this.messageKey = messageKey;
    }

    public String getLabel(MessageSource messageSource, Locale locale) {
        return messageSource.getMessage(this.messageKey, null, locale);
    }

    public String getMessageKey() {
        return messageKey;
    }
}
