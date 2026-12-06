package GETEC.example.GTEC.Enums;


import org.springframework.context.MessageSource;
import java.util.Locale;

public enum Category {
    PROJECT_MANAGEMENT("category.project_management"),
    SOFTWARE_TESTING("category.software_testing"),
    FULLSTACK_DEVELOPMENT("category.fullstack_development"),
    NETWORKS_SYSTEMS("category.networks_systems"),
    DATABASES("category.databases"),
    DATA_ANALYST("category.data_analyst"),
    ERP_SAP("category.erp_sap");

    private final String messageKey;

    Category(String messageKey) {
        this.messageKey = messageKey;
    }

    public String getMessageKey() {
        return messageKey;
    }

    public String getLabel(MessageSource messageSource, Locale locale) {
        return messageSource.getMessage(this.messageKey, null, locale);
    }

}
