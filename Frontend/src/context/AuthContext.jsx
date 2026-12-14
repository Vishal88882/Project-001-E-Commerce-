import { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { loginUser, signupUser, deleteAccount, updatePassword, updateProfile } from '../services/UserAuthService';

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem("User")) || null;
    });

    useEffect(() => {
        if (user) {
            localStorage.setItem("User", JSON.stringify(user));
        } else {
            localStorage.removeItem("User");
        }
    }, [user]);

    const login = async (credentials) => {
        try {
            const data = await loginUser(credentials);
            setUser(data.user || data);
            toast.success("Logged In Successfully");
            return true;
        } catch (err) {
            toast.error(err.message || "Invalid Email or Password");
            return false;
        }
    };

    const signup = async (userData) => {
        try {
            const res = await signupUser(userData);
            const createdUser = res.data || res.user || res;

            setUser(createdUser);
            localStorage.setItem("User", JSON.stringify(createdUser));
            
            toast.success("Account Created Successfully");
            return true;
        } catch (err) {
            toast.error(err.message || "Signup Failed");
            return false;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("User");
        toast.success("Logged Out Successfully");
    };

    const removeAccount = async () => {
        try {
            await deleteAccount();
            setUser(null);
            localStorage.removeItem("User");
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
            const updatedUser = data.user || data.data || profileData;
            setUser(updatedUser);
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

    const isLoggedIn = Boolean(user);
    const isAdmin = Boolean(user?.isAdmin);

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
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
        </AuthContext.Provider>
    );
};


export const useAuth = () => useContext(AuthContext);
export default AuthProvider;
