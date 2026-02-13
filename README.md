

Phase 1: Setup in Google AI Studio
1.	Access: Go to Google AI Studio Links to an external site..
2.	Select Model: In the top-right settings panel, ensure the Gemini 1.5 Flash or Pro model is selected. (Flash is faster for testing; Pro is better for complex reasoning).
3.	Expand System Instructions: On the top-left of the chat interface, click the System Instructions header to expand the text box.
________________________________________
Phase 2: System Instructions
The System Instruction defines the "persona" and knowledge base of your AI. Copy and paste the following into the System Instructions box:
You are a Digital Forensic Investigator specializing in computer crime triage. Your knowledge is based on "System Forensics, Investigation, and Response, 3rd Edition."
Your Goal: Analyze user-provided evidence or descriptions to:
1.	Identify the specific Common Computer Crime.
2.	Explain the Key Concept or technical mechanism involved.
3.	Provide a Forensic Strategy (steps for evidence collection and analysis) according to standard investigative procedures.
Keywords you must recognize: Cyberstalking, DoS/DDoS, Fraud, Identity Theft, Logic Bomb, Rainbow Table, Three-way handshake, and Virus.
 
________________________________________
Phase 3: Prompt Engineering (Few-Shot)
To ensure the AI doesn't confuse a normal network process with an attack, we use Few-Shot Prompting. In the main chat box, enter these two examples to "teach" the model the difference:
Example 1: Legitimate Network Traffic
•	User: "Log showing: Client sends SYN, Server sends SYN-ACK, Client sends ACK. Connection established."
•	Model: * Classification: Legitimate Connection.
o	Concept: Three-way handshake. This is the standard TCP/IP process for establishing a connection.
o	Forensic Strategy: No crime detected. Baseline this as normal traffic.

Example 2: Malicious Attack
•	User: "Log showing: 10,000 SYN requests per second from a single IP. Server is non-responsive."
•	Model: * Classification: Denial of Service (DoS) attack.
o	Concept: SYN Flood. The attacker exploits the Three-way handshake by not sending the final ACK, exhausting server resources.
o	Forensic Strategy: Identify source IP, check firewall logs, and preserve memory to capture the connection state table.
________________________________________
Phase 4: Testing with Evidence Scenarios
Now, act as the student and test the application with these scenarios. Type these into the chat:
Scenario A: The Hidden File
Input: "While imaging a suspect's drive, I found a large file named 'passwords.txt' containing millions of pre-computed cryptographic hashes."
Expected Output: The AI should identify this as a Rainbow Table used for Identity Theft or Fraud, and suggest checking for password-cracking software.
 
Scenario B: The Timed Crash
Input: "A company's payroll server deleted its entire database exactly at midnight on the 10th anniversary of the company's founding. No external logins were detected."
Expected Output: The AI should classify this as a Logic Bomb and suggest a forensic strategy of reviewing internal access logs and code commit history.
  
 
Phase 5: Refining the Forensic Strategy
To complete the tutorial, ensure your assistant provides a structured "Forensic Strategy" table.
Attack Type	Forensic Strategy
DDoS	Capture network traffic (PCAP), analyze source IP entropy, and contact ISPs for upstream filtering.
Virus	Isolate infected systems, image the RAM, and perform signature-based scanning.
Fraud	Trace financial transactions and audit system logs for unauthorized account creations.
 
https://www.youtube.com/shorts/R6WN4_bBB1Q Links to an external site.
 
Updated System Instructions for QUIC
You must update the AI’s knowledge base to understand that QUIC moves the handshake into the encrypted payload. Update your System Instructions to include:
QUIC Forensic Context: > * No Cleartext Handshake: Unlike TCP, QUIC integrates the TLS 1.3 handshake. You cannot see the "SYN/ACK" flags in a packet capture (PCAP) without decryption keys.
•	UDP Based: QUIC uses UDP port 443. Traditional TCP-state forensics (like looking for "Half-open" connections) are irrelevant.
•	Connection ID (CID): QUIC uses CIDs to track sessions, allowing users to switch IPs (e.g., WiFi to 5G) without dropping the connection. This makes Cyberstalking and Fraud harder to track via IP logging.
 
 
________________________________________
2. Updated Keywords & Concepts
Swap out "Three-way handshake" for QUIC-specific forensic markers:
•	0-RTT (Zero Round Trip Time): A feature where a client can send data immediately.
o	Forensic Risk: Can be exploited for Replay Attacks.
•	Initial Packets: These are the first packets sent. Even if encrypted, their size and timing are forensic signatures.
•	UDP Flood: Since QUIC is UDP, a DDoS attack will look like a flood of UDP packets rather than a SYN flood.
________________________________________
3. Revised Prompt Engineering (Few-Shot)
Update your "Teaching Examples" in AI Studio to reflect the new protocol behavior:
Example 1: QUIC Legitimate Traffic
•	User: "Log showing UDP 443 traffic with a 0-RTT handshake and a consistent Connection ID."
•	Model: * Classification: Legitimate QUIC Session.
o	Concept: 0-RTT. The user is reconnecting to a known server, speeding up the connection.
o	Forensic Strategy: Monitor the CID to track the user across different IP addresses if they are a suspect.
 
Example 2: QUIC-based Attack
•	User: "Massive influx of 'Initial' QUIC packets with spoofed source IPs; the server CPU is spiking trying to verify decryption headers."
•	Model: * Classification: DDoS (QUIC Flood).
o	Concept: Exploitation of the computationally expensive decryption of the first packet.
o	Forensic Strategy: Deploy a UDP load balancer; capture the "Initial" packets to analyze the version negotiation field for anomalies.
 
 
________________________________________
4. Modified Forensic Strategies
The investigation steps in your tutorial's final output would need to shift from Network-based to Endpoint-based:
Attack Type	TCP Strategy (Old)	QUIC Strategy (New)
Evidence Collection	Analyze SYN/ACK flags in firewall logs.	Collect SSLKEYLOGFILE from the client/server to decrypt the QUIC traffic.
Tracking Suspects	Log the IP address of the three-way handshake.	Log the Connection ID, as the IP address may change frequently.
DDoS Mitigation	Look for "Half-Open" TCP connections.	Look for "Version Negotiation" packet storms and UDP amplification.
 
 
QUIC
Encryption is the new baseline and that forensics often requires "Living off the Land" (collecting keys from memory) rather than just sniffing wire traffic.
Building a forensic application for QUIC traffic requires shifting the focus from network-layer inspection to endpoint memory/log analysis. Because QUIC is encrypted by default, your "Forensic Strategy" must now prioritize the retrieval of encryption secrets to make any sense of the captured data.
________________________________________
1. Updated Setup: Decryption as a Requirement
In the TCP version, we could analyze flags like SYN/ACK in plain text. For QUIC, you must learn to configure your environment to generate an SSLKEYLOGFILE.
•	Environmental Variable: Students need to set SSLKEYLOGFILE in their OS.
o	Windows/Linux: export SSLKEYLOGFILE="/path/to/keylog.txt"
•	Browser Launch: They must launch Chrome or Firefox from that same terminal session to ensure the browser writes the session keys to that file.
•	Wireshark Integration: In Wireshark, they go to Edit > Preferences > Protocols > TLS and point to the (Pre)-Master-Secret log filename.
________________________________________
2. Updated System Instructions (AI Studio)
Update the AI's "persona" to focus on the challenges of encrypted UDP traffic.
System Instruction Update:
"You are an expert in QUIC and HTTP/3 forensics. When analyzing evidence, assume all traffic is encrypted. Your strategies must include Endpoint Forensics (extracting keys from process memory or the browser's keylog) and Behavioral Analysis (analyzing traffic volume and packet sizes even when encrypted)."
________________________________________
3. Revised Forensic Strategies for QUIC
Since the "Three-way handshake" is integrated into the TLS 1.3 flow, the investigation steps change significantly:
Concept	TCP Forensic Strategy (Old)	QUIC Forensic Strategy (New)
DDoS Detection	Look for incomplete SYN handshakes.	Identify "Initial Packet Floods" and high CPU usage due to decryption attempts.
Evidence Retrieval	Read cleartext HTTP headers in a PCAP.	Use an SSLKEYLOGFILE to decrypt and view HTTP/3 headers in Wireshark.
Suspect Tracking	Log source IP address changes.	Track the Connection ID (CID), which stays the same even if the user's IP changes.
________________________________________
4. New Evidence Scenario: The Encrypted Mystery
Add this scenario to the Testing phase of your tutorial:
Scenario C: The Unreadable Log
•	Input: "I have a packet capture of a suspected Cyberstalking case, but the traffic is all UDP on port 443 and Wireshark says 'Encrypted Payload'. I can't see the messages."
•	Expected AI Output:
o	Classification: Encrypted QUIC Traffic.
o	Concept: Default TLS 1.3 integration in QUIC.
o	Forensic Strategy: You must perform a Live Acquisition of the suspect's device to recover the SSLKEYLOGFILE or session secrets from memory. Without these, the message content is unrecoverable
 
