# SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
# SPDX-License-Identifier: Apache-2.0

"""Tests for the range-score histogram built by aggregate_metrics."""

from __future__ import annotations

import pytest
from nhx_evals_sdk.metrics.aggregation import aggregate_metrics
from nhx_evals_sdk.metrics.protocol import MetricOutput, MetricOutputSpec, MetricResult
from nhx_evals_sdk.values.results import AggregateRangeScore


@pytest.mark.parametrize(
    "values",
    [
        # min + 10 * ((max - min) / 10) rounds below max for each of these.
        [0.1, 0.3],
        [0.2, 0.5, 0.9],
        [0.1, 0.2, 0.3, 0.3],
    ],
)
def test_histogram_counts_every_value_including_the_maximum(values: list[float]) -> None:
    aggregate = aggregate_metrics(
        [MetricResult(outputs=[MetricOutput(name="score", value=value)]) for value in values],
        [MetricOutputSpec.continuous_score("score")],
    )

    (score,) = aggregate.scores
    assert isinstance(score, AggregateRangeScore)
    assert score.histogram is not None
    assert sum(bin.count for bin in score.histogram.bins) == score.count == len(values)
    last_bin = score.histogram.bins[-1]
    assert last_bin.upper_bound == max(values)
    assert last_bin.count == values.count(max(values))
