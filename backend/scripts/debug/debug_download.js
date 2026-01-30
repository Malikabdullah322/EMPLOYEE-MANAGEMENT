// using native fetch

const login = async () => {
    try {
        // Try known admin
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'tempadmin@test.com', password: 'password123' })
        });
        const data = await response.json();
        if (data.success) return data.token;

        console.log("Login failed with admin@example.com", data);
        return null; // Might need to list users to find one
    } catch (e) {
        console.error("Login Error:", e);
    }
};

const run = async () => {
    // 1. Login
    let token = await login();
    if (!token) {
        console.log("trying alternative login...");
        // Fallback or just list users if this fails
        // Assume failure for now
        return;
    }
    console.log("Got Token.");

    // 2. Get Payrolls to find an ID
    const payRes = await fetch('http://localhost:5000/api/payroll', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const payData = await payRes.json();
    if (!payData.success || payData.payrolls.length === 0) {
        console.log("No payrolls found to download.");
        return;
    }
    const pid = payData.payrolls[0].id;
    console.log("Found Payroll ID:", pid);

    // 3. Download
    console.log(`Attempting download for ID ${pid}...`);
    const downRes = await fetch(`http://localhost:5000/api/payroll/${pid}/download`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    console.log("Download Status:", downRes.status);
    console.log("Content-Type:", downRes.headers.get('content-type'));

    if (downRes.status === 200) {
        const text = await downRes.text(); // PDF binary content
        console.log(`Received ${text.length} bytes.`);
        if (text.substring(0, 4) === '%PDF') {
            console.log("Header check passed: Is PDF.");
        } else {
            console.log("Header check failed: Not PDF.");
            console.log("First 100 chars:", text.substring(0, 100));
        }
    } else {
        const errorText = await downRes.text();
        console.log("Error Body:", errorText);
    }
};

run();
