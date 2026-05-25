package com.downtimetracker.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "alert_thresholds")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlertThreshold {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "machine_id", nullable = false)
    private Machine machine;

    @Column(name = "max_downtime_per_week")
    private Integer maxDowntimePerWeek;

    @Column(name = "max_breakdowns_per_week")
    private Integer maxBreakdownsPerWeek;

    @Column(name = "alert_email", nullable = false)
    private String alertEmail;
}
