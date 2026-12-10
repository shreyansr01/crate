import React from 'react';

export default function StockBadge({ quantity, detailed = false }) {
  if (quantity === 0) {
    return (
      <span className="badge badge-danger tabular-nums">
        Out of stock
      </span>
    );
  }

  if (quantity <= 10) {
    return (
      <span className="badge badge-warning tabular-nums">
        {detailed ? `Low stock (${quantity})` : `${quantity} left`}
      </span>
    );
  }

  return (
    <span className="badge badge-success tabular-nums">
      {detailed ? `In stock (${quantity})` : `${quantity} in stock`}
    </span>
  );
}
