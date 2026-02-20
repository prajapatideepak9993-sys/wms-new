package com.warehouse.service;

import com.warehouse.model.Party;
import com.warehouse.model.PartyType;
import com.warehouse.repository.PartyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PartyService {
    private final PartyRepository partyRepository;

    public List<Party> getAllParties() {
        return partyRepository.findAll();
    }

    public List<Party> getPartiesByType(PartyType type) {
        return partyRepository.findByType(type);
    }

    public Party getPartyById(Long id) {
        if (id == null)
            throw new IllegalArgumentException("ID cannot be null");
        return partyRepository.findById(id).orElseThrow(() -> new RuntimeException("Party not found"));
    }

    public Party saveParty(Party party) {
        if (party == null)
            throw new IllegalArgumentException("Party cannot be null");
        return partyRepository.save(party);
    }

    public void deleteParty(Long id) {
        if (id == null)
            throw new IllegalArgumentException("ID cannot be null");
        partyRepository.deleteById(id);
    }
}
