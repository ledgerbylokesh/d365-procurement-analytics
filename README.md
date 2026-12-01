# D365 procurement analytics

How much of an approved requisition is already committed on purchase orders? This TypeScript example joins the two line-level datasets and shows where an order could not be matched or pushed a requisition over budget.

## Try it

Use Node.js 24. The demo runs with checked-in fixtures and works without a Microsoft account.

```sh
git clone https://github.com/ledgerbylokesh/d365-procurement-analytics.git
cd d365-procurement-analytics
npm ci
npm test
npm run demo
```

In the demo, two fictional orders total 22.86 USD against a 22.50 USD requisition. A separate EUR order stays visible in its own company and currency group, with an unmatched-requisition flag.

## Use it in your own code

Call `examineProcurement` with requisition lines, purchase-order lines and an as-of date. Use `procurementCsv` to hand off the spend view.

## Scope and further reading

These examples compare committed amounts. Receiving, invoicing, taxes, freight, change orders and currency conversion are outside the model. Optional Microsoft adapters use read-only requests and need a licensed sandbox, your own configuration, and separate validation. The examples have only been tested locally.

- [Business rules and implementation guide](docs/implementation.md)
- [Optional Microsoft and Power Automate setup](docs/integrations.md)
- [Contributing](CONTRIBUTING.md)
- [Reporting a security issue](SECURITY.md)

## On lokeshbudhrani.com

- [Try purchase requisition analytics](https://lokeshbudhrani.com/projects/purchase-requisition-analytics/#demo)
- [Try purchase order analytics](https://lokeshbudhrani.com/projects/purchase-order-analytics/#demo)

The original code is [MIT licensed](LICENSE). The [fictional datasets](DATA-LICENSE.md) use CC0 1.0.
