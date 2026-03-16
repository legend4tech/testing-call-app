// import { useCallback } from 'react';
// import analytics from '@react-native-firebase/analytics';

// // Define types for event parameters based on the schema
// type LandingPageViewParams = {
//   device_type: string;
//   referrer?: string;
// };

// type KeywordSearchParams = {
//   keyword: string;
//   city: string;
// };

// type MicButtonParams = {
//   session_id: string;
// };

// type CallRequestParams = {
//   vendor_id: string;
//   keyword: string;
// };

// type CallConnectParams = {
//   vendor_id: string;
//   call_duration: number;
// };

// type CallFailedParams = {
//   keyword: string;
//   failure_reason: string;
// };

// type VendorProfileParams = {
//   vendor_id: string;
//   keyword: string;
// };

// type FirstCallParams = {
//   user_id: string;
//   vendor_id: string;
// };

// type TransactionInitiatedParams = {
//   transaction_type: string;
//   amount: number;
// };

// type TransactionApprovedParams = {
//   transaction_id: string;
//   amount: number;
// };

// type TransactionFailedParams = {
//   reason: string;
//   amount: number;
// };

// type ReviewSubmittedParams = {
//   rating: number;
//   vendor_id: string;
// };

// type DailyReturnedUserParams = {
//   user_id: string;
// };

// type VendorInviteParams = {
//   channel: string;
//   vendor_type: string;
// };

// type PushNotificationParams = {
//   notification_type: string;
// };

// // Custom hook for GA4 event tracking
// export const useGA4Tracking = () => {
//   const logEvent = useCallback(async (eventName: string, params: object) => {
//     try {
//       const eventParams = {
//         ...params,
//         timestamp: new Date().toISOString(),
//       };
//       await analytics().logEvent(eventName, eventParams);
//       // console.log(`GA4 Event logged: ${eventName}`, eventParams);
//     } catch (error) {
//       console.error(`Failed to log GA4 event: ${eventName}`, error);
//     }
//   }, []);

//   // Event tracking functions based on schema
//   const trackLandingPageView = useCallback(
//     (params: LandingPageViewParams) => {
//       logEvent('landing_page_view', params);
//     },
//     [logEvent]
//   );

//   const trackKeywordSearchInitiated = useCallback(
//     (params: KeywordSearchParams) => {
//       logEvent('keyword_search_initiated', params);
//     },
//     [logEvent]
//   );

//   const trackMicButtonPressed = useCallback(
//     (params: MicButtonParams) => {
//       logEvent('mic_button_pressed', params);
//     },
//     [logEvent]
//   );

//   const trackCallRequestTriggered = useCallback(
//     (params: CallRequestParams) => {
//       logEvent('call_request_triggered', params);
//     },
//     [logEvent]
//   );

//   const trackCallConnect = useCallback(
//     (params: CallConnectParams) => {
//       logEvent('call_connect', params);
//     },
//     [logEvent]
//   );

//   const trackCallFailed = useCallback(
//     (params: CallFailedParams) => {
//       logEvent('call_failed', params);
//     },
//     [logEvent]
//   );

//   const trackVendorProfileViewed = useCallback(
//     (params: VendorProfileParams) => {
//       logEvent('vendor_profile_viewed', params);
//     },
//     [logEvent]
//   );

//   const trackFirstCallCompleted = useCallback(
//     (params: FirstCallParams) => {
//       logEvent('first_call_completed', params);
//     },
//     [logEvent]
//   );

//   const trackInCallTransactionInitiated = useCallback(
//     (params: TransactionInitiatedParams) => {
//       logEvent('in_call_transaction_initiated', params);
//     },
//     [logEvent]
//   );

//   const trackTransactionApproved = useCallback(
//     (params: TransactionApprovedParams) => {
//       logEvent('transaction_approved', params);
//     },
//     [logEvent]
//   );

//   const trackTransactionFailed = useCallback(
//     (params: TransactionFailedParams) => {
//       logEvent('transaction_failed', params);
//     },
//     [logEvent]
//   );

//   const trackReviewSubmitted = useCallback(
//     (params: ReviewSubmittedParams) => {
//       logEvent('review_submitted', params);
//     },
//     [logEvent]
//   );

//   const trackDailyReturnedUser = useCallback(
//     (params: DailyReturnedUserParams) => {
//       logEvent('daily_returned_user', params);
//     },
//     [logEvent]
//   );

//   const trackVendorInviteShared = useCallback(
//     (params: VendorInviteParams) => {
//       logEvent('vendor_invite_shared', params);
//     },
//     [logEvent]
//   );

//   const trackPushNotificationClicked = useCallback(
//     (params: PushNotificationParams) => {
//       logEvent('push_notification_clicked', params);
//     },
//     [logEvent]
//   );

//   return {
//     trackLandingPageView,
//     trackKeywordSearchInitiated,
//     trackMicButtonPressed,
//     trackCallRequestTriggered,
//     trackCallConnect,
//     trackCallFailed,
//     trackVendorProfileViewed,
//     trackFirstCallCompleted,
//     trackInCallTransactionInitiated,
//     trackTransactionApproved,
//     trackTransactionFailed,
//     trackReviewSubmitted,
//     trackDailyReturnedUser,
//     trackVendorInviteShared,
//     trackPushNotificationClicked,
//   };
// };