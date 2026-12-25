package com.reopiya.employeemanagement.dto;

import java.util.List;

public class DepartmentDTO {
    private String name;
    private List<String> positions;

    public DepartmentDTO(String name, List<String> positions) {
        this.name = name;
        this.positions = positions;
    }

    // Getter ve Setter'lar
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public List<String> getPositions() { return positions; }
    public void setPositions(List<String> positions) { this.positions = positions; }
}