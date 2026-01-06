"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseController = void 0;
const database_1 = require("../config/database");
const Purchase_1 = require("../models/Purchase");
const Asset_1 = require("../models/Asset");
const typeorm_1 = require("typeorm");
class PurchaseController {
    constructor() {
        this.purchaseRepository = database_1.AppDataSource.getRepository(Purchase_1.Purchase);
        this.assetRepository = database_1.AppDataSource.getRepository(Asset_1.Asset);
    }
    async createPurchase(req, res) {
        try {
            const { assetId, baseId, quantity, unitPrice: providedUnitPrice, supplier, invoiceNumber } = req.body;
            // Validate required fields
            if (!assetId || !baseId || !quantity) {
                res.status(400).json({ error: 'Asset ID, Base ID, and Quantity are required' });
                return;
            }
            const purchaseQuantity = parseInt(String(quantity));
            if (isNaN(purchaseQuantity) || purchaseQuantity <= 0) {
                res.status(400).json({ error: 'Quantity must be a positive number' });
                return;
            }
            const asset = await this.assetRepository.findOne({ where: { id: assetId } });
            if (!asset) {
                res.status(404).json({ error: 'Asset not found' });
                return;
            }
            // Determine unit price: use provided unitPrice, or fall back to asset's unitPrice
            let unitPrice;
            if (providedUnitPrice !== null && providedUnitPrice !== undefined && providedUnitPrice !== '') {
                // Use provided unit price
                unitPrice = parseFloat(String(providedUnitPrice));
                if (isNaN(unitPrice) || unitPrice <= 0) {
                    res.status(400).json({ error: 'Unit price must be a positive number' });
                    return;
                }
            }
            else {
                // Fall back to asset's unit price
                const assetUnitPrice = asset.unitPrice;
                if (assetUnitPrice === null || assetUnitPrice === undefined) {
                    res.status(400).json({ error: 'Unit price is required. Please provide a unit price or ensure the asset has a unit price set.' });
                    return;
                }
                // Convert decimal to number properly
                // TypeORM returns decimal as string from PostgreSQL, so we need to parse it
                if (typeof assetUnitPrice === 'string') {
                    unitPrice = parseFloat(assetUnitPrice);
                }
                else if (typeof assetUnitPrice === 'number') {
                    unitPrice = assetUnitPrice;
                }
                else {
                    // Handle Decimal type from pg library or other formats
                    unitPrice = parseFloat(String(assetUnitPrice));
                }
                if (isNaN(unitPrice) || unitPrice <= 0) {
                    res.status(400).json({
                        error: 'Asset has an invalid unit price. Please provide a unit price or set a valid unit price for the asset.',
                        debug: { assetUnitPrice, type: typeof assetUnitPrice, parsed: unitPrice }
                    });
                    return;
                }
            }
            // Ensure unitPrice is a proper number (not string)
            unitPrice = Number(unitPrice);
            const totalAmount = purchaseQuantity * unitPrice;
            // Validate totalAmount
            if (isNaN(totalAmount) || totalAmount <= 0) {
                res.status(400).json({ error: `Invalid total amount calculated: ${totalAmount}. Quantity: ${purchaseQuantity}, Unit Price: ${unitPrice}` });
                return;
            }
            // Ensure values are proper numbers for TypeORM
            // TypeORM with PostgreSQL decimal columns sometimes needs explicit number conversion
            const finalUnitPrice = Number(unitPrice.toFixed(2));
            const finalTotalAmount = Number(totalAmount.toFixed(2));
            // Debug logging
            console.log('Creating purchase with:', {
                assetId,
                baseId,
                quantity: purchaseQuantity,
                unitPrice: finalUnitPrice,
                totalAmount: finalTotalAmount,
                unitPriceType: typeof finalUnitPrice,
                totalAmountType: typeof finalTotalAmount
            });
            // Validate final values before creating entity
            if (finalUnitPrice === null || finalUnitPrice === undefined || isNaN(finalUnitPrice)) {
                res.status(400).json({ error: `Invalid unit price: ${finalUnitPrice}` });
                return;
            }
            if (finalTotalAmount === null || finalTotalAmount === undefined || isNaN(finalTotalAmount)) {
                res.status(400).json({ error: `Invalid total amount: ${finalTotalAmount}` });
                return;
            }
            // Create purchase entity using repository.create() but ensure all values are set
            const purchaseData = {
                assetId,
                baseId,
                quantity: purchaseQuantity,
                unitPrice: finalUnitPrice,
                totalAmount: finalTotalAmount,
                supplier: supplier || null,
                invoiceNumber: invoiceNumber || null,
                createdById: req.user.id
            };
            // Verify all required fields are set
            if (purchaseData.unitPrice === undefined || purchaseData.unitPrice === null) {
                res.status(400).json({ error: 'Unit price is missing in purchase data' });
                return;
            }
            if (purchaseData.totalAmount === undefined || purchaseData.totalAmount === null) {
                res.status(400).json({ error: 'Total amount is missing in purchase data' });
                return;
            }
            // Create purchase entity directly to avoid TypeORM type issues
            // Ensure decimal values are explicitly set as numbers
            const purchase = new Purchase_1.Purchase();
            purchase.assetId = purchaseData.assetId;
            purchase.baseId = purchaseData.baseId;
            purchase.quantity = purchaseData.quantity;
            // Explicitly convert to number to ensure TypeORM recognizes it
            // Use parseFloat and ensure it's a valid number
            const unitPriceNum = parseFloat(String(finalUnitPrice));
            const totalAmountNum = parseFloat(String(finalTotalAmount));
            if (isNaN(unitPriceNum) || unitPriceNum <= 0) {
                res.status(400).json({ error: `Invalid unit price value: ${finalUnitPrice}` });
                return;
            }
            if (isNaN(totalAmountNum) || totalAmountNum <= 0) {
                res.status(400).json({ error: `Invalid total amount value: ${finalTotalAmount}` });
                return;
            }
            purchase.unitPrice = unitPriceNum;
            purchase.totalAmount = totalAmountNum;
            purchase.supplier = purchaseData.supplier;
            purchase.invoiceNumber = purchaseData.invoiceNumber;
            purchase.createdById = purchaseData.createdById;
            // Double-check values are set correctly
            console.log('Purchase object values:', {
                unitPrice: purchase.unitPrice,
                totalAmount: purchase.totalAmount,
                unitPriceType: typeof purchase.unitPrice,
                totalAmountType: typeof purchase.totalAmount,
                unitPriceValue: purchase.unitPrice,
                totalAmountValue: purchase.totalAmount
            });
            // Final verification - check that purchase entity has the values
            if (!purchase || purchase.unitPrice === undefined || purchase.unitPrice === null) {
                console.error('Purchase entity missing unitPrice:', purchase);
                res.status(400).json({ error: 'Purchase entity is missing unitPrice after creation' });
                return;
            }
            if (purchase.totalAmount === undefined || purchase.totalAmount === null) {
                console.error('Purchase entity missing totalAmount:', purchase);
                res.status(400).json({ error: 'Purchase entity is missing totalAmount after creation' });
                return;
            }
            console.log('Purchase entity before save:', {
                unitPrice: purchase.unitPrice,
                totalAmount: purchase.totalAmount,
                unitPriceType: typeof purchase.unitPrice,
                totalAmountType: typeof purchase.totalAmount
            });
            // Update asset quantity
            asset.quantity += purchaseQuantity;
            await this.assetRepository.save(asset);
            // Ensure values are definitely numbers before saving
            // Double-check that unitPriceNum and totalAmountNum are valid
            console.log('Final values before insert:', {
                unitPriceNum,
                totalAmountNum,
                unitPriceType: typeof unitPriceNum,
                totalAmountType: typeof totalAmountNum,
                unitPriceIsNaN: isNaN(unitPriceNum),
                totalAmountIsNaN: isNaN(totalAmountNum)
            });
            if (!unitPriceNum || isNaN(unitPriceNum) || unitPriceNum <= 0) {
                res.status(400).json({ error: `Invalid unit price: ${unitPriceNum}` });
                return;
            }
            if (!totalAmountNum || isNaN(totalAmountNum) || totalAmountNum <= 0) {
                res.status(400).json({ error: `Invalid total amount: ${totalAmountNum}` });
                return;
            }
            // Use raw SQL query with explicit parameter binding to ensure decimal values are inserted correctly
            // This is the most reliable method for PostgreSQL decimal columns
            // CRITICAL: Convert to strings and validate before inserting
            const unitPriceStr = String(unitPriceNum);
            const totalAmountStr = String(totalAmountNum);
            // Final validation - ensure strings are valid numbers
            if (!unitPriceStr || unitPriceStr === 'NaN' || unitPriceStr === 'null' || unitPriceStr === 'undefined') {
                console.error('Invalid unitPrice string:', unitPriceStr);
                res.status(400).json({ error: `Invalid unit price string: ${unitPriceStr}` });
                return;
            }
            if (!totalAmountStr || totalAmountStr === 'NaN' || totalAmountStr === 'null' || totalAmountStr === 'undefined') {
                console.error('Invalid totalAmount string:', totalAmountStr);
                res.status(400).json({ error: `Invalid total amount string: ${totalAmountStr}` });
                return;
            }
            console.log('Inserting purchase with raw SQL - values:', {
                assetId: purchase.assetId,
                baseId: purchase.baseId,
                quantity: purchase.quantity,
                unitPrice: unitPriceStr,
                totalAmount: totalAmountStr,
                supplier: purchase.supplier,
                invoiceNumber: purchase.invoiceNumber,
                createdById: purchase.createdById
            });
            // Use raw SQL to bypass TypeORM's entity system completely
            const result = await this.purchaseRepository.manager.query(`INSERT INTO purchases (
          "assetId", "baseId", quantity, "unitPrice", "totalAmount", 
          supplier, "invoiceNumber", "createdById", "purchaseDate"
        ) VALUES ($1, $2, $3, $4::numeric(10,2), $5::numeric(10,2), $6, $7, $8, NOW())
        RETURNING id`, [
                purchase.assetId,
                purchase.baseId,
                purchase.quantity,
                unitPriceStr, // Already converted to string
                totalAmountStr, // Already converted to string
                purchase.supplier || null,
                purchase.invoiceNumber || null,
                purchase.createdById
            ]);
            console.log('Insert result:', result);
            const savedPurchaseId = result[0]?.id;
            if (!savedPurchaseId) {
                console.error('Failed to get purchase ID from insert result:', result);
                res.status(500).json({ error: 'Purchase was created but ID could not be retrieved' });
                return;
            }
            // Reload the purchase with relations to return complete data
            const purchaseWithRelations = await this.purchaseRepository.findOne({
                where: { id: savedPurchaseId },
                relations: ['asset', 'base', 'createdBy']
            });
            if (!purchaseWithRelations) {
                res.status(500).json({ error: 'Purchase was created but could not be retrieved' });
                return;
            }
            res.status(201).json(purchaseWithRelations);
        }
        catch (error) {
            console.error('Purchase creation error:', error);
            // Provide more detailed error message
            const errorMessage = error.message || 'Unknown error occurred';
            const errorDetails = error.detail || error.code || '';
            res.status(400).json({
                error: errorMessage,
                details: errorDetails,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            });
        }
    }
    async getPurchases(req, res) {
        try {
            const { baseId, equipmentType, startDate, endDate } = req.query;
            const filter = {};
            if (baseId)
                filter.baseId = baseId;
            if (startDate && endDate) {
                filter.purchaseDate = (0, typeorm_1.Between)(new Date(startDate), new Date(endDate));
            }
            const purchases = await this.purchaseRepository.find({
                where: filter,
                relations: ['asset', 'base', 'createdBy'],
                order: { purchaseDate: 'DESC' }
            });
            let filteredPurchases = purchases;
            if (equipmentType) {
                filteredPurchases = purchases.filter(p => p.asset && p.asset.equipmentType === equipmentType);
            }
            // Transform response to only include purchase-specific data and minimal asset info
            const response = filteredPurchases.map(purchase => ({
                id: purchase.id,
                assetId: purchase.assetId,
                baseId: purchase.baseId,
                quantity: purchase.quantity,
                unitPrice: purchase.unitPrice,
                totalAmount: purchase.totalAmount,
                supplier: purchase.supplier,
                invoiceNumber: purchase.invoiceNumber,
                purchaseDate: purchase.purchaseDate,
                createdById: purchase.createdById,
                // Only include essential asset fields, not asset history
                asset: purchase.asset ? {
                    id: purchase.asset.id,
                    name: purchase.asset.name,
                    equipmentType: purchase.asset.equipmentType
                } : null,
                // Only include essential base fields
                base: purchase.base ? {
                    id: purchase.base.id,
                    name: purchase.base.name
                } : null
            }));
            res.json(response);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async getPurchaseById(req, res) {
        try {
            const purchase = await this.purchaseRepository.findOne({
                where: { id: req.params.id },
                relations: ['asset', 'base', 'createdBy']
            });
            if (!purchase) {
                res.status(404).json({ error: 'Purchase not found' });
                return;
            }
            res.json(purchase);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.PurchaseController = PurchaseController;
