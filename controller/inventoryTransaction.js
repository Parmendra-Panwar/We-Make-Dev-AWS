
import {
  findTransactionsByInventory,
} from "../models/InventoryTransaction.js";

export const getInventoryTransactions = async (req, res) => {
  if (req.user?.userType !== "inventory") {
    return res.status(403).json({
      success: false,
      message: "Only inventory owners can access transactions.",
    });
  }

  const transactions = await findTransactionsByInventory(
    req.user.inventoryId
  );

  // Newest transactions first
  transactions.sort(
    (a, b) =>
      new Date(b.timestamp) - new Date(a.timestamp)
  );

  res.status(200).json({
    success: true,
    count: transactions.length,
    transactions,
  });
};
