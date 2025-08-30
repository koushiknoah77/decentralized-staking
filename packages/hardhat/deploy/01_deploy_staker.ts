import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

/**
 * Deploys the ExampleExternalContract first, then the Staker contract,
 * passing the external contract's address into Staker's constructor.
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployExampleExternalContract: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;
  await deploy("ExampleExternalContract", {
    from: deployer,
    log: true,
    autoMine: hre.network.name === "hardhat" || hre.network.name === "localhost",
  });
};
deployExampleExternalContract.tags = ["ExampleExternalContract"];

const deployStaker: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, get } = hre.deployments;

  // Ensure the ExampleExternalContract has been deployed and get its address
  const exampleExternalContract = await get("ExampleExternalContract");

  await deploy("Staker", {
    from: deployer,
    args: [exampleExternalContract.address], // Pass the external contract address
    log: true,
    autoMine: hre.network.name === "hardhat" || hre.network.name === "localhost",
  });
};
// Ensure Staker deploy runs after ExampleExternalContract deploy
deployStaker.tags = ["Staker"];
deployStaker.dependencies = ["ExampleExternalContract"];

export default deployStaker;
export { deployExampleExternalContract };
