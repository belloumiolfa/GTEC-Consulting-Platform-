package GETEC.example.GTEC.Validations;

import jakarta.validation.GroupSequence;
@GroupSequence({
        SequenceValidation.Basic.class,
        SequenceValidation.Advanced.class,
        SequenceValidation.Create.class,
        SequenceValidation.Update.class
})

public class SequenceValidation {
    public interface Basic {}    // 1- Basic required fields
                                // (e.g., non-null, non-blank, simple format checks)
    public interface Advanced {} // 2- More complex validation
                                // (e.g., email format, regex, inter-field logic)
    public interface Create {}   // 3- Validations specific to entity creation
                                // (e.g., password required)
    public interface Update {}   // 4- Validations specific to updates
                                // (e.g., ID required, password optional)
                                // This interface defines the *order* of validation groups

    @GroupSequence({Basic.class, Advanced.class, Create.class, Update.class})
    public interface Ordered {
    }


}
