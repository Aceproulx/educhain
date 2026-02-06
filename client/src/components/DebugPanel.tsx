import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useWeb3 } from "@/contexts/Web3Context";
import { getContractInstance, CONTRACT_ADDRESS } from "@/lib/web3";
import { toast } from "sonner";
import { Loader2, AlertCircle, CheckCircle2, XCircle } from "lucide-react";

export default function DebugPanel() {
    const { account, isConnected } = useWeb3();
    const [isLoading, setIsLoading] = useState(false);
    const [institutionStatus, setInstitutionStatus] = useState<any>(null);

    const checkInstitutionStatus = async () => {
        if (!isConnected || !account) {
            toast.error("Please connect your wallet first");
            return;
        }

        setIsLoading(true);
        try {
            const contract = await getContractInstance(CONTRACT_ADDRESS);
            const result = await contract.getInstitution(account);

            const status = {
                name: result[0],
                address: result[1],
                isVerified: result[2],
                registeredAt: Number(result[3]),
                isRegistered: result[1] !== "0x0000000000000000000000000000000000000000"
            };

            setInstitutionStatus(status);

            if (!status.isRegistered) {
                toast.error("Institution not registered yet!");
            } else if (!status.isVerified) {
                toast.warning("Institution registered but not verified yet!");
            } else {
                toast.success("Institution is registered and verified!");
            }
        } catch (error: any) {
            console.error("Error checking status:", error);
            toast.error(error.message || "Failed to check institution status");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>🔍 Debug Panel</CardTitle>
                <CardDescription>
                    Check your institution status and troubleshoot issues
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <h3 className="font-semibold">Contract Information</h3>
                    <div className="text-sm space-y-1">
                        <p><span className="text-muted-foreground">Contract Address:</span> <code className="text-xs bg-muted px-1 py-0.5 rounded">{CONTRACT_ADDRESS}</code></p>
                        <p><span className="text-muted-foreground">Your Wallet:</span> {account ? <code className="text-xs bg-muted px-1 py-0.5 rounded">{account}</code> : "Not connected"}</p>
                    </div>
                </div>

                <Button
                    onClick={checkInstitutionStatus}
                    disabled={!isConnected || isLoading}
                    className="w-full"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Checking...
                        </>
                    ) : (
                        "Check Institution Status"
                    )}
                </Button>

                {institutionStatus && (
                    <div className="space-y-3 border rounded-lg p-4">
                        <h3 className="font-semibold">Institution Status</h3>

                        <div className="space-y-2">
                            {/* Registration Status */}
                            <div className="flex items-center gap-2">
                                {institutionStatus.isRegistered ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-red-600" />
                                )}
                                <span className="text-sm">
                                    {institutionStatus.isRegistered ? "Registered" : "Not Registered"}
                                </span>
                            </div>

                            {/* Verification Status */}
                            <div className="flex items-center gap-2">
                                {institutionStatus.isVerified ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                ) : (
                                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                                )}
                                <span className="text-sm">
                                    {institutionStatus.isVerified ? "Verified ✓" : "Not Verified (Required to issue certificates)"}
                                </span>
                            </div>

                            {institutionStatus.isRegistered && (
                                <>
                                    <div className="pt-2 border-t">
                                        <p className="text-sm"><span className="text-muted-foreground">Institution Name:</span> {institutionStatus.name || "N/A"}</p>
                                        <p className="text-sm"><span className="text-muted-foreground">Registered:</span> {new Date(institutionStatus.registeredAt * 1000).toLocaleString()}</p>
                                    </div>
                                </>
                            )}

                            {/* Warning Message */}
                            {institutionStatus.isRegistered && !institutionStatus.isVerified && (
                                <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded">
                                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                                        ⚠️ <strong>Action Required:</strong> Your institution needs to be verified by the contract owner before you can issue certificates. The owner must call <code className="text-xs bg-yellow-100 dark:bg-yellow-900 px-1 py-0.5 rounded">verifyInstitution</code> with your address.
                                    </p>
                                </div>
                            )}

                            {!institutionStatus.isRegistered && (
                                <div className="mt-3 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded">
                                    <p className="text-sm text-red-800 dark:text-red-200">
                                        ❌ <strong>Not Registered:</strong> Please register your institution first using the "Register Institution" tab.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t">
                    <p><strong>Troubleshooting Tips:</strong></p>
                    <ul className="list-disc list-inside space-y-1 pl-2">
                        <li>Make sure you're connected to Sepolia Testnet</li>
                        <li>Ensure your institution is registered AND verified</li>
                        <li>Only verified institutions can issue certificates</li>
                        <li>Certificate IDs must be unique and match exactly when verifying</li>
                    </ul>
                </div>
            </CardContent>
        </Card>
    );
}
