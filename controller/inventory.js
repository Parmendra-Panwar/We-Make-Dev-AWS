import {
  findInventoryById,
  adjustInventoryStock,
} from "../models/Inventory.js";

const isInventoryOwner = (req) =>
  req.user?.userType === "inventory";

export const getMyInventory = async (req, res) => {
  if (!isInventoryOwner(req)) {
    return res.status(403).json({
      success: false,
      message: "Only inventory owners can access this resource.",
    });
  }

  const inventory = await findInventoryById(
    req.user.inventoryId
  );

  if (!inventory) {
    return res.status(404).json({
      success: false,
      message: "Inventory not found.",
    });
  }

  // Never expose password hash
  const { passwordHash, ...safeInventory } = inventory;

  res.status(200).json({
    success: true,
    inventory: safeInventory,
  });
};

export const updateStock = async (req, res) => {
  if (!isInventoryOwner(req)) {
    return res.status(403).json({
      success: false,
      message: "Only inventory owners can update stock.",
    });
  }

  const { quantity, transactionType } = req.body;

  if (
    !Number.isSafeInteger(quantity) ||
    quantity <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Quantity must be a positive integer.",
    });
  }

  if (
    !["STOCK_ADDED", "STOCK_REMOVED"].includes(
      transactionType
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid transaction type.",
    });
  }

  try {
    const transaction = await adjustInventoryStock({
      inventoryId: req.user.inventoryId,
      quantity,
      transactionType,
    });

    const updatedInventory = await findInventoryById(
      req.user.inventoryId
    );

    res.status(200).json({
      success: true,
      message: "Inventory stock updated successfully.",
      inventory: {
        totalStock: updatedInventory.totalStock,
        availableStock: updatedInventory.availableStock,
        reservedStock: updatedInventory.reservedStock,
      },
      transaction,
    });

  } catch (error) {
    if (
      error.name === "TransactionCanceledException" ||
      error.name === "ConditionalCheckFailedException"
    ) {
      return res.status(409).json({
        success: false,
        message:
          "Stock update failed. Insufficient available stock or inventory changed concurrently.",
      });
    }

    throw error;
  }
};