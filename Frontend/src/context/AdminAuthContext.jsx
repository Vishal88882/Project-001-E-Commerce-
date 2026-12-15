import { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { loginAdmin, signupAdmin, deleteAccount, updatePassword, updateProfile } from '../services/AdminAuthService';

export const AdminAuthContext = createContext();

const AdminAuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(() => {
        return JSON.parse(localStorage.getItem("admin")) || null;
    });

    useEffect(() => {
        if (admin) {
            localStorage.setItem("admin", JSON.stringify(admin));
        } else {
            localStorage.removeItem("admin");
        }
    }, [admin]);

    const login = async (credentials) => {
        try {
            const data = await loginAdmin(credentials);
            setAdmin(data.admin || data);
            toast.success("Logged In Successfully");
            return true;
        } catch (err) {
            toast.error(err.message || "Invalid Email or Password");
            return false;
        }
    };

    const signup = async (adminData) => {
        try {
            const res = await signupAdmin(adminData);
            const createdadmin = res.data || res.admin || res;

            setAdmin(createdadmin);
            localStorage.setItem("admin", JSON.stringify(createdadmin));

            toast.success("Account Created Successfully");
            return true;
        } catch (err) {
            toast.error(err.message || "Signup Failed");
            return false;
        }
    };

    const logout = () => {
        setAdmin(null);
        localStorage.removeItem("admin");
        toast.success("Logged Out Successfully");
    };

    const removeAccount = async () => {
        try {
            await deleteAccount();
            setAdmin(null);
            localStorage.removeItem("admin");
            toast.success("Account Deleted Successfully");
            return true;
        } catch (err) {
            toast.error(err.message || "Delete Failed");
            return false;
        }
    };

    const saveProfile = async (profileData) => {
        try {
            const data = await updateProfile(profileData);
            const updatedadmin = data.admin || data.data || profileData;
            setAdmin(updatedadmin);
            toast.success("Profile saved successfully");
            return true;
        }
        catch (err) {
            toast.error(err.message || "Save  Failed");
            return false;
        };
    }

    const changePassword = async (passwordData) => {
        try {
            await updatePassword(passwordData);
            toast.success("Password changed successfully");
            return true;

        } catch (err) {
            toast.error(err.message || "Password change failed");
            return false;
        };
    }

    const isLoggedIn = Boolean(admin);
    const isAdmin = Boolean(admin?.isAdmin);

    return (
        <AdminAuthContext.Provider
            value={{
                admin,
                setAdmin,
                isLoggedIn,
                isAdmin,
                login,
                signup,
                logout,
                deleteAccount: removeAccount,
                updateProfile: saveProfile,
                updatePassword: changePassword,
            }}
        >
            {children}
        </AdminAuthContext.Provider>
    );
};


export const useAuth = () => useContext(AdminAuthContext);
export default AdminAuthProvider;
