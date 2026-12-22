package gr.rtlan.schedule.finances.repo.spec;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

import org.springframework.data.jpa.domain.Specification;

import gr.rtlan.schedule.finances.dto.FinancialTransactionFilter;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.domain.FinancialTransaction;

public final class FinancialTransactionSpecifications {

    private FinancialTransactionSpecifications() {}

    public static Specification<FinancialTransaction> byFilter(FinancialTransactionFilter filter) {
        return (root, cq, cb) -> {
            List<Predicate> ps = new ArrayList<>();

            var teamJoin = root.join("team", JoinType.INNER);
            var subJoin = root.join("subcategory", JoinType.INNER);

            if (filter.getTeamId() != null) {
                ps.add(cb.equal(teamJoin.get("teamId"), filter.getTeamId()));
            }

            Instant from = filter.getTransactionDateFrom();
            Instant toExclusive = filter.getTransactionDateTo();
            if (from != null) {
                ps.add(cb.greaterThanOrEqualTo(root.get("transactionDate"), from));
            }
            if (toExclusive != null) {
                ps.add(cb.lessThan(root.get("transactionDate"), toExclusive));
            }

            if (filter.getCategoryId() != null) {
                var catJoin = subJoin.join("category", JoinType.INNER);
                ps.add(cb.equal(catJoin.get("id"), filter.getCategoryId()));
            }
            if (filter.getSubcategoryId() != null) {
                ps.add(cb.equal(subJoin.get("id"), filter.getSubcategoryId()));
            }

            jakarta.persistence.criteria.Join<?, ?> beJoin = null;
            if (filter.getBudgetEntryId() != null || filter.getFrequency() != null) {
                beJoin = root.join("budgetEntry", JoinType.INNER);
            }
            if (filter.getBudgetEntryId() != null) {
                ps.add(cb.equal(beJoin.get("id"), filter.getBudgetEntryId()));
            }

            if (filter.getUsername() != null && !filter.getUsername().isBlank()) {
                var userJoin = root.join("user", JoinType.INNER);
                ps.add(cb.equal(userJoin.get("username"), filter.getUsername()));
            }

            BigDecimal minAmt = filter.getAmountFrom();
            BigDecimal maxAmt = filter.getAmountTo();
            if (minAmt != null) {
                ps.add(cb.greaterThanOrEqualTo(root.get("amount"), minAmt));
            }
            if (maxAmt != null) {
                ps.add(cb.lessThanOrEqualTo(root.get("amount"), maxAmt));
            }

            EconomicTransactionType type = filter.getType();
            if (type != null) {
                ps.add(cb.equal(root.get("type"), type));
            }

            TransactionFrequency freq = filter.getFrequency();
            if (freq != null) {
                ps.add(cb.equal(beJoin.get("frequency"), freq));
            }

            return cb.and(ps.toArray(new Predicate[0]));
        };
    }
}
