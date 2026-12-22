package gr.rtlan.schedule.health.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import gr.rtlan.schedule.health.domain.HealthMacroRange;

public interface HealthMacroRangeRepository extends JpaRepository<HealthMacroRange, Long> {

    List<HealthMacroRange> findAllByOrderByMinCaloriesAsc();
}
