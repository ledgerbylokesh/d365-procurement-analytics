# D365 procurement analytics implementation

## Business requirements and architecture

- Read requisition lines and purchase-order lines as separate data contracts.
  Uniquely identify each line by company, document ID and line ID. Filter to
  approved requisitions and confirmed or received orders through the cutoff.
- Join eligible records by company plus explicit link. Flag absent and
  incompatible requisitions. Compare currency, vendor, project and sequence
  of dates before crediting a commitment. Aggregate the remaining recognized
  purchase orders by company, currency, calendar month and optional dimensions.
- Report requested, linked and remaining commitment, including over-commitment.
  Unmatched or incompatible spend remains visible in the PO aggregates.

## Implementation steps and limits

1. Load sample OData-shaped and SharePoint projections with distinct
   requisition and order-column schemas. Index `LineKey` on both lists.
2. Map the entity's amount into an exact decimal string, including its currency
   and agreed net/gross treatment. Run the report for a documented cutoff.
3. Validate Purchase order lines and requisition entities in the licensed
   sandbox. Linkage and status rules in the local model are illustrative.
   Freight, taxes, FX, returns, multi-vendor sourcing, change orders and booked
   receipts/invoices are beyond this example.

[Purchase requisitions overview](https://learn.microsoft.com/en-us/dynamics365/supply-chain/procurement/purchase-requisitions-overview) ·
[Purchase order overview](https://learn.microsoft.com/en-us/dynamics365/supply-chain/procurement/purchase-order-overview) ·
[Purchase order lines V2 entity and line keys](https://learn.microsoft.com/en-us/troubleshoot/dynamics-365/supply-chain/procurement/purchase-order-number-update-not-allowed)
