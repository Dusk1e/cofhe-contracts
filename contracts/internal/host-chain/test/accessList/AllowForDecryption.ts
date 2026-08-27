import { expect } from "chai";
import hre from "hardhat";

import { deployOnChainFixture, TASK_MANAGER_ADDRESS } from "../onChain/OnChain.fixture";

const { ethers } = hre;

describe("FHE allowForDecryption bindings", function () {
  before(async function () {
    await deployOnChainFixture();

    const taskManager = await ethers.getContractAt("TaskManager", TASK_MANAGER_ADDRESS);
    this.acl = await ethers.getContractAt("ACL", await taskManager.acl());

    const factory = await ethers.getContractFactory("FHEAllowForDecryptionTest");
    this.testContract = await factory.deploy();
    await this.testContract.waitForDeployment();
  });

  it("marks a fresh handle through the FHE overload", async function () {
    await expect(this.testContract.allowFreshDirect(7)).to.emit(this.acl, "AllowedForDecryption");

    const handle = await this.testContract.lastHandle();
    expect(await this.acl.isAllowedForDecryption(handle)).to.equal(true);
  });

  it("marks a fresh handle through the typed binding", async function () {
    await expect(this.testContract.allowFreshThroughBinding(9)).to.emit(
      this.acl,
      "AllowedForDecryption"
    );

    const handle = await this.testContract.lastHandle();
    expect(await this.acl.isAllowedForDecryption(handle)).to.equal(true);
  });

  it("preserves ACL authorization for an arbitrary handle", async function () {
    const unauthorizedHandle = ethers.keccak256(ethers.toUtf8Bytes("not-allowed"));

    await expect(this.testContract.allowExisting(unauthorizedHandle))
      .to.be.revertedWithCustomError(this.acl, "SenderNotAllowed")
      .withArgs(await this.testContract.getAddress());
    expect(await this.acl.isAllowedForDecryption(unauthorizedHandle)).to.equal(false);
  });
});
