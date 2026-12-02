package com.task_manager.demo.specifications;

import java.util.Locale;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Component;

import com.task_manager.demo.enums.TaskStatus;
import com.task_manager.demo.models.Task;
import com.task_manager.demo.models.User;

@Component
public class TaskSpecification {

    public Specification<Task> belongsTo(User user) {
        return (root, query, criteriaBuilder) -> criteriaBuilder.equal(root.get("user"), user);
    }

    public Specification<Task> titleContains(String title) {
        if (title == null || title.isBlank()) {
            return Specification.unrestricted();
        }
        String pattern = containsPattern(title);
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern, '\\');
    }

    public Specification<Task> descriptionContains(String description) {
        if (description == null || description.isBlank()) {
            return Specification.unrestricted();
        }
        String pattern = containsPattern(description);
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern, '\\');
    }

    public Specification<Task> hasStatus(TaskStatus status) {
        if (status == null) {
            return Specification.unrestricted();
        }
        return (root, query, criteriaBuilder) -> criteriaBuilder.equal(root.get("status"), status);
    }

    private String containsPattern(String value) {
        String escaped = value.toLowerCase(Locale.ROOT)
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
        return "%" + escaped + "%";
    }
}
