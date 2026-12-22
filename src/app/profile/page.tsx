"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/common/Header";
import { Sidebar } from "@/components/common/Sidebar";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { API_URL } from "@/services/api-url";

interface UserProfile {
    id: string;
    email: string;
    plan: string;
    name: string;
    username: string;
    avatarUrl: string;
    bio: string;
    websiteUrl: string;
    createdAt: string;
    updatedAt: string;
}

export default function ProfilePage() {
    const router = useRouter();
    const { accessToken, logout, setUser } = useAuthStore();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // Email form
    const [email, setEmail] = useState("");
    const [emailSaving, setEmailSaving] = useState(false);

    // Password form
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [passwordSaving, setPasswordSaving] = useState(false);

    // Profile details form
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [bio, setBio] = useState("");
    const [websiteUrl, setWebsiteUrl] = useState("");
    const [profileSaving, setProfileSaving] = useState(false);

    // Delete form
    const [deletePassword, setDeletePassword] = useState("");
    const [deleting, setDeleting] = useState(false);

    const fetchProfile = useCallback(async () => {
        if (!accessToken) return;
        try {
            const res = await fetch(`${API_URL}/users/me`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            if (!res.ok) throw new Error("Failed to load profile");
            const data = await res.json();
            setProfile(data);
            setEmail(data.email);
            setName(data.name || "");
            setUsername(data.username || "");
            setAvatarUrl(data.avatarUrl || "");
            setBio(data.bio || "");
            setWebsiteUrl(data.websiteUrl || "");
        } catch {
            setMessage({ type: "error", text: "Failed to load profile" });
        } finally {
            setLoading(false);
        }
    }, [accessToken]);

    useEffect(() => {
        if (!accessToken) {
            router.push("/login");
            return;
        }
        void fetchProfile();
    }, [accessToken, fetchProfile, router]);

    async function handleUpdateProfile(e: React.FormEvent) {
        e.preventDefault();
        setMessage(null);
        setProfileSaving(true);

        try {
            const res = await fetch(`${API_URL}/users/me/profile`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ name, username, avatarUrl, bio, websiteUrl }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to update profile");

            setProfile(data);
            setUser({
                id: data.id,
                email: data.email,
                plan: data.plan,
                name: data.name,
                avatarUrl: data.avatarUrl,
            });
            setMessage({ type: "success", text: "Profile updated successfully" });
        } catch (err) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Update failed" });
        } finally {
            setProfileSaving(false);
        }
    }

    async function handleUpdateEmail(e: React.FormEvent) {
        e.preventDefault();
        setMessage(null);
        setEmailSaving(true);

        try {
            const res = await fetch(`${API_URL}/users/me/email`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to update email");

            setProfile(data);
            setUser({
                id: data.id,
                email: data.email,
                plan: data.plan,
                name: data.name,
                avatarUrl: data.avatarUrl,
            });
            setMessage({ type: "success", text: "Email updated successfully" });
        } catch (err) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Update failed" });
        } finally {
            setEmailSaving(false);
        }
    }

    async function handleChangePassword(e: React.FormEvent) {
        e.preventDefault();
        setMessage(null);

        if (newPassword !== confirmNewPassword) {
            setMessage({ type: "error", text: "New passwords do not match" });
            return;
        }

        setPasswordSaving(true);

        try {
            const res = await fetch(`${API_URL}/users/me/password`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ currentPassword, newPassword }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to change password");

            setCurrentPassword("");
            setNewPassword("");
            setConfirmNewPassword("");
            setMessage({ type: "success", text: "Password changed successfully" });
        } catch (err) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Change failed" });
        } finally {
            setPasswordSaving(false);
        }
    }

    async function handleDeleteAccount() {
        setMessage(null);
        setDeleting(true);

        try {
            const res = await fetch(`${API_URL}/users/me`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ password: deletePassword }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to delete account");

            logout();
            router.push("/login");
        } catch (err) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Delete failed" });
        } finally {
            setDeleting(false);
        }
    }

    if (loading) {
        return (
            <div className="flex h-screen flex-col">
                <Header />
                <div className="flex flex-1 overflow-hidden">
                    <Sidebar />
                    <main className="flex-1 flex items-center justify-center bg-muted/30">
                        <p className="text-muted-foreground">Loading profile...</p>
                    </main>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen flex-col">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar />
                <main className="flex-1 overflow-y-auto bg-muted/30 p-6">
                    <div className="mx-auto max-w-2xl space-y-6">
                        {/* Page Header */}
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
                            <p className="text-sm text-muted-foreground">
                                Manage your account settings and preferences
                            </p>
                        </div>

                        <Separator />

                        {/* Toast */}
                        {message && (
                            <div
                                className={`rounded-md border p-3 ${message.type === "success"
                                    ? "bg-green-500/10 border-green-500/20 text-green-500"
                                    : "bg-destructive/10 border-destructive/20 text-destructive"
                                    }`}
                            >
                                <p className="text-sm">{message.text}</p>
                            </div>
                        )}

                        {/* Account Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Account Information</CardTitle>
                                <CardDescription>Your account details and current plan</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">User ID</p>
                                        <p className="text-xs text-muted-foreground font-mono">{profile?.id}</p>
                                    </div>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">Plan</p>
                                        <p className="text-xs text-muted-foreground">Your current subscription</p>
                                    </div>
                                    <Badge
                                        className={
                                            profile?.plan === "PRO"
                                                ? "bg-blue-500/10 text-blue-500 border-blue-500/20"
                                                : profile?.plan === "ENTERPRISE"
                                                    ? "bg-purple-500/10 text-purple-500 border-purple-500/20"
                                                    : ""
                                        }
                                        variant="outline"
                                    >
                                        {profile?.plan}
                                    </Badge>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">Member Since</p>
                                        <p className="text-xs text-muted-foreground">
                                            {profile?.createdAt
                                                ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                })
                                                : "—"}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Profile Details */}
                        <Card>
                            <form onSubmit={handleUpdateProfile}>
                                <CardHeader>
                                    <CardTitle>Profile Details</CardTitle>
                                    <CardDescription>Your public profile information</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Avatar preview */}
                                    <div className="flex items-center gap-4">
                                        {avatarUrl ? (
                                            <Image
                                                src={avatarUrl}
                                                alt="Avatar"
                                                width={64}
                                                height={64}
                                                className="h-16 w-16 rounded-full object-cover border"
                                            />
                                        ) : (
                                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary text-xl font-semibold">
                                                {(name || email || "?").charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <div className="flex-1 grid gap-2">
                                            <Label htmlFor="avatarUrl">Avatar URL</Label>
                                            <Input
                                                id="avatarUrl"
                                                type="url"
                                                placeholder="https://example.com/avatar.png"
                                                value={avatarUrl}
                                                onChange={(e) => setAvatarUrl(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="Your display name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="username">Username</Label>
                                        <Input
                                            id="username"
                                            type="text"
                                            placeholder="your-username"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="bio">Bio</Label>
                                        <Textarea
                                            id="bio"
                                            placeholder="Tell us a little about yourself"
                                            value={bio}
                                            onChange={(e) => setBio(e.target.value)}
                                            rows={3}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="websiteUrl">Website URL</Label>
                                        <Input
                                            id="websiteUrl"
                                            type="url"
                                            placeholder="https://yoursite.com"
                                            value={websiteUrl}
                                            onChange={(e) => setWebsiteUrl(e.target.value)}
                                        />
                                    </div>
                                </CardContent>
                                <CardFooter className="pt-4">
                                    <Button type="submit" disabled={profileSaving}>
                                        {profileSaving ? "Saving..." : "Save Profile"}
                                    </Button>
                                </CardFooter>
                            </form>
                        </Card>

                        {/* Update Email */}
                        <Card>
                            <form onSubmit={handleUpdateEmail}>
                                <CardHeader>
                                    <CardTitle>Email Address</CardTitle>
                                    <CardDescription>Update the email associated with your account</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                </CardContent>
                                <CardFooter className="pt-4">
                                    <Button type="submit" disabled={emailSaving || email === profile?.email}>
                                        {emailSaving ? "Saving..." : "Update Email"}
                                    </Button>
                                </CardFooter>
                            </form>
                        </Card>

                        {/* Change Password */}
                        <Card>
                            <form onSubmit={handleChangePassword}>
                                <CardHeader>
                                    <CardTitle>Change Password</CardTitle>
                                    <CardDescription>
                                        Enter your current password and choose a new one
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="current-password">Current Password</Label>
                                        <Input
                                            id="current-password"
                                            type="password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="new-password">New Password</Label>
                                        <Input
                                            id="new-password"
                                            type="password"
                                            placeholder="At least 6 characters"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            required
                                            minLength={6}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="confirm-new-password">Confirm New Password</Label>
                                        <Input
                                            id="confirm-new-password"
                                            type="password"
                                            value={confirmNewPassword}
                                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                </CardContent>
                                <CardFooter className="pt-4">
                                    <Button type="submit" disabled={passwordSaving}>
                                        {passwordSaving ? "Changing..." : "Change Password"}
                                    </Button>
                                </CardFooter>
                            </form>
                        </Card>

                        {/* Danger Zone */}
                        <Card className="border-destructive/50">
                            <CardHeader>
                                <CardTitle className="text-destructive">Danger Zone</CardTitle>
                                <CardDescription>
                                    Permanently delete your account and all associated data
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">Delete Account</p>
                                        <p className="text-xs text-muted-foreground">
                                            This action cannot be undone. All projects, endpoints, and bricks will be lost.
                                        </p>
                                    </div>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button variant="destructive" size="sm">
                                                Delete Account
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Delete Account</DialogTitle>
                                                <DialogDescription>
                                                    This will permanently delete your account and all data.
                                                    Enter your password to confirm.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-2 py-4">
                                                <Label htmlFor="delete-password">Password</Label>
                                                <Input
                                                    id="delete-password"
                                                    type="password"
                                                    placeholder="Enter your password"
                                                    value={deletePassword}
                                                    onChange={(e) => setDeletePassword(e.target.value)}
                                                />
                                            </div>
                                            <DialogFooter>
                                                <Button variant="outline">Cancel</Button>
                                                <Button
                                                    variant="destructive"
                                                    disabled={!deletePassword || deleting}
                                                    onClick={handleDeleteAccount}
                                                >
                                                    {deleting ? "Deleting..." : "Delete Permanently"}
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    );
}
