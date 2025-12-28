import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, X, Loader2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface MultiImageUploadProps {
    value: string[];
    onChange: (urls: string[]) => void;
    label?: string;
    disabled?: boolean;
}

const MultiImageUpload = ({ value = [], onChange, label = "Product Gallery", disabled }: MultiImageUploadProps) => {
    const [uploading, setUploading] = useState(false);
    const { toast } = useToast();

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        try {
            setUploading(true);

            if (!event.target.files || event.target.files.length === 0) {
                return;
            }

            const newUrls: string[] = [];

            for (let i = 0; i < event.target.files.length; i++) {
                const file = event.target.files[i];
                const fileExt = file.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('images')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                const { data } = supabase.storage.from('images').getPublicUrl(filePath);
                newUrls.push(data.publicUrl);
            }

            onChange([...value, ...newUrls]);
            toast({ title: 'Images uploaded successfully' });
        } catch (error: any) {
            toast({
                title: 'Error uploading images',
                description: error.message,
                variant: 'destructive'
            });
        } finally {
            setUploading(false);
            // Reset input value to allow selecting same file again if needed
            event.target.value = '';
        }
    };

    const removeImage = (indexToRemove: number) => {
        onChange(value.filter((_, index) => index !== indexToRemove));
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Label>{label}</Label>
                <span className="text-xs text-muted-foreground">{value.length} images selected</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {value.map((url, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden border bg-muted group">
                        <img
                            src={url}
                            alt={`Gallery ${index + 1}`}
                            className="w-full h-full object-cover"
                        />
                        <button
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 p-1.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            type="button"
                            disabled={disabled}
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}

                <div className="flex items-center justify-center aspect-square border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors relative">
                    <input
                        type="file"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        accept="image/*"
                        multiple
                        onChange={handleUpload}
                        disabled={disabled || uploading}
                    />
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                        {uploading ? (
                            <Loader2 className="h-8 w-8 animate-spin mb-2" />
                        ) : (
                            <Plus className="h-8 w-8 mb-2" />
                        )}
                        <span className="text-xs">{uploading ? 'Uploading...' : 'Add Images'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MultiImageUpload;
