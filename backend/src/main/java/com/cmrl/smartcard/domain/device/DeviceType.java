package com.cmrl.smartcard.domain.device;

/**
 * Categories of smart card processing hardware at CMRL stations.
 */
public enum DeviceType {
    /** Ticket Office Machine — primary operator workstation. */
    TOM,
    /** Automatic Fare Collection gate — entry/exit. */
    AFC_GATE,
    /** Top-up kiosk for self-service recharge. */
    KIOSK,
    /** Portable handheld device used for mobile operations. */
    HANDHELD,
    /** Ticket Vending Machine. */
    TVM,
    /** Customer Service Terminal. */
    CST,
    /** Card Reader peripheral. */
    CARD_READER,
    /** QR Scanner peripheral. */
    QR_SCANNER,
    /** Receipt Printer peripheral. */
    PRINTER,
    /** EDC / POS Payment Terminal peripheral. */
    EDC
}
