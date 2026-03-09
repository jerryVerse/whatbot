import { DynamicTool } from "@langchain/core/tools";
import { useSvcDb } from "./svcdb";

export const getUserInfoTool = new DynamicTool({
    name: "get_user_info",
    description: "Useful for getting user information by User ID (UID). Input should be the UID.",
    func: async (uid: string) => {
        const db = useSvcDb();
        try {
            // Try using the function first as requested
            const [rows]: any = await db.query("SELECT fun_get_usrinfo(?) as info", [uid]);
            if (rows && rows.length > 0 && rows[0].info) {
                return rows[0].info;
            }

            // Fallback to table query if function returns null or logic dictates
            const [userRows]: any = await db.query("SELECT * FROM usermst WHERE uid = ?", [uid]);
            if (userRows && userRows.length > 0) {
                return JSON.stringify(userRows[0]);
            }
            return "User not found.";
        } catch (error: any) {
            return `Error fetching user info: ${error.message}`;
        }
    },
});

export const getOrderInfoTool = new DynamicTool({
    name: "get_order_info",
    description: "Useful for getting order information by Order Number (OrdNum). Input should be the Order Number.",
    func: async (ordNum: string) => {
        const db = useSvcDb();
        try {
            // Try using the function first as requested
            const [rows]: any = await db.query("SELECT fun_get_ordinfo(?) as info", [ordNum]);
            if (rows && rows.length > 0 && rows[0].info) {
                return rows[0].info;
            }

            // Fallback
            const [ordRows]: any = await db.query("SELECT * FROM ordmst WHERE ordno = ?", [ordNum]);
            if (ordRows && ordRows.length > 0) {
                return JSON.stringify(ordRows[0]);
            }

            return "Order not found.";
        } catch (error: any) {
            return `Error fetching order info: ${error.message}`;
        }
    },
});
