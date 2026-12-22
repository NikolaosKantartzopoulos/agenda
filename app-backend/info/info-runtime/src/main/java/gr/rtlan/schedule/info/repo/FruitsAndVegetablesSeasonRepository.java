package gr.rtlan.schedule.info.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

import gr.rtlan.schedule.info.domain.FruitsAndVegetablesSeason;

@Repository
public interface FruitsAndVegetablesSeasonRepository extends JpaRepository<FruitsAndVegetablesSeason, String> {

    /**
     * Finds all fruits or vegetables that are currently in season
     * (i.e., the given date is between season_start_date and season_end_date).
     *
     * Usage example:
     *     repository.findBySeasonStartDateBeforeAndSeasonEndDateAfter(now, now);
     */
    List<FruitsAndVegetablesSeason> findBySeasonStartDateBeforeAndSeasonEndDateAfter(Instant seasonStartDate, Instant seasonEndDate);

    /**
     * Finds all items whose season starts after the given date.
     */
    List<FruitsAndVegetablesSeason> findBySeasonStartDateAfter(Instant date);

    /**
     * Finds all items whose season ended before the given date.
     */
    List<FruitsAndVegetablesSeason> findBySeasonEndDateBefore(Instant date);
}
