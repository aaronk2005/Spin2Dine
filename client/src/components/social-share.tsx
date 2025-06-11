import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Share2, Copy, MessageCircle, Mail, Instagram, 
  Facebook, Twitter, Check, ExternalLink 
} from 'lucide-react';
import type { Restaurant } from "@/types/restaurant";

interface SocialShareProps {
  restaurant: Restaurant;
}

export function SocialShare({ restaurant }: SocialShareProps) {
  const [copied, setCopied] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  const shareText = `🎯 Just discovered ${restaurant.name} using Spin2Dine! ${restaurant.rating ? `⭐ ${restaurant.rating}/5` : ''} ${restaurant.vicinity ? `📍 ${restaurant.vicinity}` : ''}\n\nTry Spin2Dine to find your perfect restaurant! 🍽️`;
  
  const shareUrl = window.location.origin;
  const restaurantUrl = getGoogleMapsUrl(restaurant);

  function getGoogleMapsUrl(restaurant: Restaurant): string {
    if (restaurant.geometry?.location) {
      const { lat, lng } = restaurant.geometry.location;
      return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${restaurant.place_id}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.name)}`;
  }

  const copyToClipboard = async () => {
    try {
      const fullText = `${shareText}\n\n🗺️ View on Maps: ${restaurantUrl}\n🎲 Try Spin2Dine: ${shareUrl}`;
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const shareViaEmail = () => {
    const subject = encodeURIComponent(`Check out ${restaurant.name}!`);
    const body = encodeURIComponent(`${shareText}\n\n🗺️ View on Maps: ${restaurantUrl}\n🎲 Try Spin2Dine: ${shareUrl}`);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const shareViaSMS = () => {
    const text = encodeURIComponent(`${shareText}\n\n🗺️ ${restaurantUrl}\n🎲 ${shareUrl}`);
    window.open(`sms:?body=${text}`);
  };

  const shareViaWhatsApp = () => {
    const text = encodeURIComponent(`${shareText}\n\n🗺️ ${restaurantUrl}\n🎲 ${shareUrl}`);
    window.open(`https://wa.me/?text=${text}`);
  };

  const shareViaTwitter = () => {
    const text = encodeURIComponent(shareText);
    const url = encodeURIComponent(shareUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`);
  };

  const shareViaFacebook = () => {
    const url = encodeURIComponent(shareUrl);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`);
  };

  const shareViaInstagram = () => {
    // Instagram doesn't support direct URL sharing, so we copy to clipboard with hashtags
    const instagramText = `${shareText}\n\n#Spin2Dine #FoodDiscovery #RestaurantFinder #FoodieLife`;
    navigator.clipboard.writeText(instagramText).then(() => {
      alert('Text copied to clipboard! You can now paste it in Instagram.');
    });
  };

  const shareViaNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Check out ${restaurant.name}!`,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.error('Error sharing: ', err);
      }
    } else {
      setShowShareMenu(!showShareMenu);
    }
  };

  return (
    <div className="relative">
      <Button
        onClick={shareViaNative}
        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-full shadow-lg transition-all duration-300 flex items-center gap-2 text-sm sm:text-base"
      >
        <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="hidden xs:inline">Share Discovery</span>
        <span className="xs:hidden">Share</span>
      </Button>

      {/* Share Menu (for browsers without native share) */}
      {showShareMenu && !navigator.share && (
        <Card className="absolute top-full mt-2 right-0 sm:left-1/2 sm:-translate-x-1/2 z-50 w-72 sm:w-80 shadow-xl border-2 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Share Your Discovery
            </h3>
            
            <div className="space-y-3">
              {/* Copy Link */}
              <Button
                onClick={copyToClipboard}
                variant="outline"
                className="w-full justify-start text-left"
                disabled={copied}
              >
                {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </Button>

              {/* Direct sharing options */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={shareViaSMS}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  SMS
                </Button>
                
                <Button
                  onClick={shareViaEmail}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </Button>
                
                <Button
                  onClick={shareViaWhatsApp}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </Button>
                
                <Button
                  onClick={shareViaTwitter}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Twitter className="w-4 h-4" />
                  Twitter
                </Button>
                
                <Button
                  onClick={shareViaFacebook}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Facebook className="w-4 h-4" />
                  Facebook
                </Button>
                
                <Button
                  onClick={shareViaInstagram}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Instagram className="w-4 h-4" />
                  Instagram
                </Button>
              </div>

              {/* Restaurant Link */}
              <div className="pt-2 border-t">
                <Button
                  onClick={() => window.open(restaurantUrl, '_blank')}
                  variant="outline"
                  size="sm"
                  className="w-full flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Restaurant on Maps
                </Button>
              </div>
            </div>
            
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-gray-500">
                Share this amazing restaurant discovery with your friends!
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}