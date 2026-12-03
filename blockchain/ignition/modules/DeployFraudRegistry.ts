import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const DeployFraudRegistryModule = buildModule(
  "DeployFraudRegistryModule",
  (m) => {
    const fraudRegistry = m.contract("FraudRegistry");

    return { fraudRegistry };
  }
);

export default DeployFraudRegistryModule;