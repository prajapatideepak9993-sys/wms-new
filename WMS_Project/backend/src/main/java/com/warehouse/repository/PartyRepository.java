package com.warehouse.repository;

import com.warehouse.model.Party;
import com.warehouse.model.PartyType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PartyRepository extends JpaRepository<Party, Long> {
    List<Party> findByType(PartyType type);
}
