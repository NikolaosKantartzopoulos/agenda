package gr.rtlan.schedule.common.validation;

public interface Validator<T> {

    void validate(T request);
}
