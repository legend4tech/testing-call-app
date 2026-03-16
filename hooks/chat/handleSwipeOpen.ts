import * as Haptics from "expo-haptics";
import { HandleSwipeOpenParams } from "@/components/chats/MessageType/types";

export default ({
    swipeableRowRef,
    messageId,
    onSwipeReply,
    currentMessage,
}: HandleSwipeOpenParams) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    swipeableRowRef.current.forEach((swipeable, id) => {
      if (id !== messageId && swipeable) {
        swipeable.close();
      }
    });
    onSwipeReply(currentMessage);
    const swipeable = swipeableRowRef.current.get(messageId);
    if (swipeable) {
      requestAnimationFrame(() => {
        swipeable.close();
      });
      setTimeout(() => {
        swipeable.close();
      }, 10);
    }
}