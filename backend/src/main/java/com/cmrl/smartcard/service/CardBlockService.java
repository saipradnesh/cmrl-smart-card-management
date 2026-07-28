package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.block.CardBlockResponse;
import com.cmrl.smartcard.dto.block.CustomerSearchResponse;
import com.cmrl.smartcard.dto.block.GenerateOtpRequest;
import com.cmrl.smartcard.dto.block.GenerateOtpResponse;
import com.cmrl.smartcard.dto.block.VerifyOtpAndBlockRequest;

/**
 * Service contract for the CMRL card-block workflow.
 *
 * <h3>Workflow</h3>
 * <ol>
 *   <li>{@link #searchCustomer} — look up customer by mobile number, return active cards.</li>
 *   <li>{@link #generateOtp} — validate card is ACTIVE, create OTP, simulate SMS.</li>
 *   <li>{@link #verifyOtpAndBlock} — verify OTP, block card, record transaction + receipt atomically.</li>
 * </ol>
 */
public interface CardBlockService {

    /**
     * Searches for a registered customer by mobile number.
     * Returns customer details and all their ACTIVE smart cards.
     *
     * @param mobileNumber 10-digit Indian mobile number
     */
    CustomerSearchResponse searchCustomer(String mobileNumber);

    /**
     * Generates a 6-digit OTP for the selected card-block operation.
     * Simulates SMS delivery (logs OTP; returns it only in dev mode).
     *
     * @param request          card ID + block reason + optional remarks
     * @param operatorUsername authenticated operator
     */
    GenerateOtpResponse generateOtp(GenerateOtpRequest request, String operatorUsername);

    /**
     * Verifies the OTP and, on success, blocks the card atomically:
     * updates card status, creates CARD_BLOCK transaction, generates receipt.
     *
     * @param request          OTP ID + code + block reason
     * @param operatorUsername authenticated operator
     */
    CardBlockResponse verifyOtpAndBlock(VerifyOtpAndBlockRequest request, String operatorUsername);
}
