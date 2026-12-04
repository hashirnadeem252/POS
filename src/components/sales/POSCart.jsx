// components/sales/POSCart.jsx
import { Fragment, useEffect, useRef, useState } from "react";
import {
  ShoppingCart,
  RotateCcw,
  ArrowLeftRight,
  Ban,
  RotateCw,
  Trash2,
  Minus,
  Plus,
  Percent,
} from "lucide-react";
import POSCartTotals from "./POSCartTotals";
import { useTranslation } from "react-i18next";
import { useSettings } from "../../contexts/SettingsContext";
import EmptyState from "../common/EmptyState";

function POSCart({
  mode,
  cartItems,
  cartScrollRequest,
  activeCount,
  voidedCount,
  returnCount,
  exchangeCount,
  updateReturnQuantity,
  updateExchangeQuantity,
  updateSaleQuantity,
  updateDiscount,
  toggleVoid,
  removeItem,
  toggleItemType,
  saleData,
  isManualReturn,
}) {
  const { t } = useTranslation();
  const { formatCurrency } = useSettings();
  const [expandedItems, setExpandedItems] = useState(() => new Set());
  const [discountEditorKey, setDiscountEditorKey] = useState(null);
  const cartItemsContainerRef = useRef(null);

  useEffect(() => {
    if (!cartScrollRequest) return;

    const container = cartItemsContainerRef.current;
    const row = container?.querySelector(
      `[data-cart-product-id="${cartScrollRequest.productId}"]`
    );
    row?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [cartScrollRequest]);

  const toggleItemOptions = (rowKey) => {
    const isClosing = expandedItems.has(rowKey);
    setExpandedItems((current) => {
      const next = new Set(current);
      if (isClosing) {
        next.delete(rowKey);
      } else {
        next.add(rowKey);
      }
      return next;
    });
    if (isClosing) {
      setDiscountEditorKey((current) =>
        current === rowKey ? null : current
      );
    }
  };

  return (
    <div className="pos-center">
      {/* Header */}
      <div className="cart-header">
        <h3 className="cart-title">
          {mode === "return" ? (
            <>
              <RotateCcw size={16} strokeWidth={2} />
              {t("pos.returnExchangeCart")}
            </>
          ) : (
            <>
              <ShoppingCart size={16} strokeWidth={2} />
              {t("pos.cart")}
            </>
          )}
        </h3>

        <div className="cart-stats">
          {returnCount > 0 && (
            <span className="stat-badge stat-return">
              <RotateCcw size={11} strokeWidth={2.5} />
              {returnCount} returns
            </span>
          )}
          {exchangeCount > 0 && (
            <span className="stat-badge stat-exchange">
              <ArrowLeftRight size={11} strokeWidth={2.5} />
              {exchangeCount} exchange
            </span>
          )}
          <span className="stat-badge stat-total">
            {activeCount} total
          </span>
          {voidedCount > 0 && (
            <span className="stat-badge stat-void">
              <Ban size={11} strokeWidth={2.5} />
              {voidedCount} voided
            </span>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="cart-items-container" ref={cartItemsContainerRef}>
        {cartItems.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart size={36} strokeWidth={1.25} />}
            title={t("pos.noItems")}
            description={mode === "return" ? t("pos.addForReturn") : t("pos.clickToAdd")}
            compact
          />
        ) : (
          <table className="cart-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Code</th>
                <th>Qty</th>
                <th>Type</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item, index) => {
                const isVoided = item.isVoid || item.rowState === "Deleted";

                // ✅ Single source of truth for the type
                const isReturnItem = item.itemType === "return";
                const isExchangeItem = item.itemType === "exchange";
                const isSaleItem = item.itemType === "sale";

                // ✅ Sale items from an invoice are LOCKED until toggled
                const isLockedInvoiceSale =
                  isSaleItem &&
                  item.isFromOriginalInvoice === true &&
                  mode === "return";

                // ✅ Sale badge should be clickable only when toggling makes sense
                const canToggleSaleBadge = isLockedInvoiceSale && !isVoided;

                const rowKey = `${item.saleDetailId || 0}-${item.productId}-${index}`;
                const isExpanded = expandedItems.has(rowKey);
                const hasDiscount = Number(item.discount) > 0;
                const isDiscountEditorOpen = discountEditorKey === rowKey;

                return (
                  <Fragment key={rowKey}>
                    <tr
                      data-cart-product-id={item.productId}
                      className={isVoided ? "voided-row" : ""}
                    >
                      <td className="cell-index">{index + 1}</td>

                      <td className="cell-product">
                        <div className="cart-item-product">
                          <button
                            type="button"
                            className={`cart-item-expand-toggle${isExpanded ? " expanded" : ""}`}
                            onClick={() => toggleItemOptions(rowKey)}
                            aria-label={`${t(isExpanded ? "pos.hideItemOptions" : "pos.showItemOptions")}: ${item.productName || `Product ${item.productId}`}`}
                            aria-expanded={isExpanded}
                            aria-controls={`cart-item-options-${index}`}
                            title={t(isExpanded ? "pos.hideItemOptions" : "pos.showItemOptions")}
                          >
                            {isExpanded ? (
                              <Minus size={15} strokeWidth={2.5} />
                            ) : (
                              <Plus size={15} strokeWidth={2.5} />
                            )}
                          </button>
                          <div className="cart-item-product-info">
                            <span
                              className={`item-name ${
                                isReturnItem
                                  ? "return-item-text"
                                  : isExchangeItem
                                  ? "exchange-item-text"
                                  : ""
                              }`}
                            >
                              {item.productName || `Product ${item.productId}`}
                            </span>
                            {hasDiscount && (
                              <span
                                className="cart-item-discount-indicator"
                                title={`${t("pos.discount")}: ${formatCurrency(item.discount)}`}
                                aria-label={`${t("pos.discount")}: ${formatCurrency(item.discount)}`}
                              >
                                <Percent size={11} strokeWidth={2.5} />
                              </span>
                            )}
                            {isVoided && <span className="void-badge">VOID</span>}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="item-code">{item.productCode}</span>
                      </td>

                    {/* Quantity column */}
                    <td>
                      {isReturnItem ? (
                        <div className="qty-control">
                          <button
                            className="qty-btn"
                            onClick={() => updateReturnQuantity(index, -1)}
                            disabled={isVoided || (item.returnQty || 0) <= 0}
                          >
                            <Minus size={12} strokeWidth={2.5} />
                          </button>
                          <span className="qty-value return-qty">
                            {item.returnQty || 0}
                          </span>
                          <button
                            className="qty-btn"
                            onClick={() => updateReturnQuantity(index, 1)}
                            disabled={
                              isVoided ||
                              (item.returnQty || 0) >=
                                (item.maxReturn ?? 999)
                            }
                          >
                            <Plus size={12} strokeWidth={2.5} />
                          </button>
                          <span className="max-qty">
                            / {item.maxReturn || 0}
                          </span>
                        </div>
                      ) : isExchangeItem ? (
                        <div className="qty-control">
                          <button
                            className="qty-btn"
                            onClick={() =>
                              updateExchangeQuantity(index, -1)
                            }
                            disabled={isVoided || (item.quantity || 0) <= 1}
                          >
                            <Minus size={12} strokeWidth={2.5} />
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            className="qty-btn"
                            onClick={() => updateExchangeQuantity(index, 1)}
                            disabled={isVoided}
                          >
                            <Plus size={12} strokeWidth={2.5} />
                          </button>
                        </div>
                      ) : (
                        // Sale item — disabled if from invoice in return mode
                        <div className="qty-control">
                          <button
                            className="qty-btn"
                            onClick={() => updateSaleQuantity(index, -1)}
                            disabled={
                              isVoided ||
                              isLockedInvoiceSale ||
                              (item.quantity || 0) <= 1
                            }
                            title={
                              isLockedInvoiceSale
                                ? "Click the Sale badge to mark as Return"
                                : ""
                            }
                          >
                            <Minus size={12} strokeWidth={2.5} />
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            className="qty-btn"
                            onClick={() => updateSaleQuantity(index, 1)}
                            disabled={isVoided || isLockedInvoiceSale}
                            title={
                              isLockedInvoiceSale
                                ? "Click the Sale badge to mark as Return"
                                : ""
                            }
                          >
                            <Plus size={12} strokeWidth={2.5} />
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Type badge */}
                    <td>
                      {isReturnItem ? (
                        <button
                          className="type-badge return-type"
                          onClick={() => !isVoided && toggleItemType(index)}
                          disabled={isVoided || isManualReturn}
                          title="Click to change to Exchange"
                        >
                          <RotateCcw size={11} strokeWidth={2.5} />
                          Return
                        </button>
                      ) : isExchangeItem ? (
                        <button
                          className="type-badge exchange-type"
                          onClick={() => !isVoided && toggleItemType(index)}
                          disabled={isVoided || isManualReturn}
                          title="Click to change to Return"
                        >
                          <ArrowLeftRight size={11} strokeWidth={2.5} />
                          Exchange
                        </button>
                      ) : canToggleSaleBadge ? (
                        // ✅ Clickable Sale badge — toggles to Return
                        <button
                          className="type-badge sale-type clickable"
                          onClick={() => toggleItemType(index)}
                          disabled={
                            (item.maxReturn ?? 0) <= 0
                          }
                          title="Click to mark this item as a Return"
                        >
                          <ShoppingCart size={11} strokeWidth={2.5} />
                          Sale
                        </button>
                      ) : (
                        // Non-clickable Sale badge (e.g., normal sale mode)
                        <span className="type-badge sale-type">
                          <ShoppingCart size={11} strokeWidth={2.5} />
                          Sale
                        </span>
                      )}
                    </td>

                    {/* Total */}
                    <td
                      className={`item-total ${
                        isReturnItem
                          ? "return-total"
                          : isExchangeItem
                          ? "exchange-total"
                          : ""
                      }`}
                    >
                      {isReturnItem
                        ? `-${formatCurrency(Math.abs(item.total || 0))}`
                        : formatCurrency(item.total || 0)}
                    </td>

                    {/* Actions */}
                    <td>
                      {isVoided ? (
                        <button
                          className="btn-icon restore"
                          onClick={() => toggleVoid(index)}
                          title="Restore item"
                        >
                          <RotateCw size={14} strokeWidth={2} />
                        </button>
                      ) : (
                        <button
                          className="btn-icon void"
                          onClick={() => removeItem(index)}
                          title="Void item"
                        >
                          <Trash2 size={14} strokeWidth={2} />
                        </button>
                      )}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr
                        id={`cart-item-options-${index}`}
                        className="cart-item-details-row"
                      >
                        <td colSpan={7}>
                          <div className="cart-item-details">
                            <div className="cart-item-tool-actions">
                              <button
                                type="button"
                                className={`cart-item-tool${hasDiscount ? " applied" : ""}`}
                                onClick={() =>
                                  setDiscountEditorKey((current) =>
                                    current === rowKey ? null : rowKey
                                  )
                                }
                                aria-expanded={isDiscountEditorOpen}
                                disabled={isVoided || isReturnItem}
                              >
                                <Percent size={14} strokeWidth={2.2} />
                                <span>
                                  {t(
                                    hasDiscount
                                      ? "pos.editItemDiscount"
                                      : "pos.applyItemDiscount"
                                  )}
                                </span>
                                {hasDiscount && (
                                  <span className="cart-item-tool-value">
                                    {formatCurrency(item.discount)}
                                  </span>
                                )}
                              </button>
                            </div>
                            {isDiscountEditorOpen && (
                              <div className="cart-item-discount-editor">
                                <label htmlFor={`cart-item-discount-${index}`}>
                                  {t("pos.discount")}
                                  <small>{t("pos.lineDiscount")}</small>
                                </label>
                                <input
                                  id={`cart-item-discount-${index}`}
                                  type="number"
                                  className="input-sm cart-item-discount-input"
                                  value={item.discount}
                                  onChange={(e) =>
                                    updateDiscount(index, e.target.value)
                                  }
                                  step="0.01"
                                  min="0"
                                  aria-label={`${t("pos.discount")} for ${item.productName || `Product ${item.productId}`}`}
                                  disabled={isVoided || isReturnItem}
                                />
                                <span className="cart-item-details-hint">
                                  {t("pos.perItemLine")}
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <POSCartTotals
        mode={mode}
        saleData={saleData}
        cartItems={cartItems}
        returnCount={returnCount}
        exchangeCount={exchangeCount}
      />
    </div>
  );
}

export default POSCart;