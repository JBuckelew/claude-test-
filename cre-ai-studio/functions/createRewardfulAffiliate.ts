import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { first_name, last_name, email } = await req.json();

    if (!first_name || !last_name || !email) {
      return Response.json(
        { error: 'First name, last name, and email are required' },
        { status: 400 }
      );
    }

    const rewardfulApiSecret = Deno.env.get('REWARDFUL_API_SECRET');
    if (!rewardfulApiSecret) {
      console.error('REWARDFUL_API_SECRET not found in environment');
      return Response.json(
        { error: 'Rewardful API credentials not configured' },
        { status: 500 }
      );
    }

    // Create affiliate in Rewardful via REST API
    // Uses HTTP Basic Auth: API secret as username, blank password
    const authHeader = btoa(`${rewardfulApiSecret}:`);

    const rewardfulResponse = await fetch(
      'https://api.getrewardful.com/v1/affiliates',
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          first_name,
          last_name,
          email,
        }),
      }
    );

    const rewardfulData = await rewardfulResponse.json();

    if (!rewardfulResponse.ok) {
      console.error('Rewardful API error:', rewardfulData);
      return Response.json(
        { error: rewardfulData.error || 'Failed to create affiliate in Rewardful' },
        { status: rewardfulResponse.status }
      );
    }

    // Extract the affiliate link from the response
    const affiliateLink =
      rewardfulData.links && rewardfulData.links.length > 0
        ? rewardfulData.links[0].url
        : null;

    // Send welcome email to the new affiliate
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: 'Welcome to the CRE AI Studio Referral Program!',
        body: `Hi ${first_name},\n\nWelcome to the CRE AI Studio Referral Program! We're excited to have you on board.\n\n${affiliateLink ? `Your unique referral link is:\n${affiliateLink}\n\nShare this link with your network. When someone signs up through your link, you'll earn commissions on their subscription.\n\n` : ''}You'll also receive an email directly from Rewardful with your affiliate dashboard access and referral link details.\n\nIf you have any questions, reply to this email or reach out to us at hello@creaistudio.com.\n\nBest,\nThe CRE AI Studio Team`,
      });
    } catch (emailError) {
      // Log but don't fail the request if welcome email fails
      console.error('Failed to send welcome email:', emailError);
    }

    // Notify the CRE AI Studio team
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: 'hello@creaistudio.com',
        subject: 'New Referral Program Affiliate Signup',
        body: `New affiliate signup:\n\nName: ${first_name} ${last_name}\nEmail: ${email}\nAffiliate ID: ${rewardfulData.id}\n${affiliateLink ? `Referral Link: ${affiliateLink}` : ''}\n\nTimestamp: ${new Date().toISOString()}`,
      });
    } catch (notifyError) {
      console.error('Failed to send team notification:', notifyError);
    }

    return Response.json({
      success: true,
      affiliate: {
        id: rewardfulData.id,
        first_name: rewardfulData.first_name,
        last_name: rewardfulData.last_name,
        email: rewardfulData.email,
        link: affiliateLink,
      },
    });
  } catch (error) {
    console.error('Error creating Rewardful affiliate:', error);
    return Response.json(
      { error: error.message || 'Failed to create affiliate' },
      { status: 500 }
    );
  }
});
