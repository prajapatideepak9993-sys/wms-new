package com.warehouse.controller;

import com.warehouse.model.Party;
import com.warehouse.service.PartyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/parties")
@RequiredArgsConstructor
public class PartyController {
    private final PartyService partyService;

    @GetMapping
    public List<Party> getAllParties() {
        return partyService.getAllParties();
    }

    @PostMapping
    public ResponseEntity<Party> createParty(@RequestBody Party party) {
        return ResponseEntity.ok(partyService.saveParty(party));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Party> getPartyById(@PathVariable Long id) {
        return ResponseEntity.ok(partyService.getPartyById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Party> updateParty(@PathVariable Long id, @RequestBody Party party) {
        party.setId(id);
        return ResponseEntity.ok(partyService.saveParty(party));
    }
}
